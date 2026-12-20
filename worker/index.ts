import { docket } from "~/lib/docket"
import { projects } from "~/lib/projects"

type Env = {
	ASSETS: {
		fetch(request: Request): Promise<Response>
	}
	AUTHENTIK_API_TOKEN: string | undefined
}

const AUTHENTIK_USERS_URL = "https://auth.buape.com/api/v3/core/users/"
const AUTHENTIK_PAGE_SIZE = 100
const AUTHENTIK_STAFF_GROUP_NAME = "everyone@"
const AUTHENTIK_GUEST_GROUP_NAME = "Guest"
const STAFF_CACHE_TTL_MS = 5 * 60 * 1000

type AuthentikUser = {
	username?: string
	name?: string
	type?: string
	attributes?: {
		hidden?: boolean | string
		display_name?: string
		avatar?: string
		discord_id?: string
		github_username?: string
		website?: string
		bio?: string
		discord?: {
			id?: string
			username?: string
			display_name?: string
			global_name?: string
			avatar_url?: string
		}
	}
	groups_obj?: {
		name?: string
		attributes?: { public?: boolean | string }
	}[]
}

type StaffMember = {
	id: string
	positions: string[]
	username: string
	hierarchyPosition: number
	avatarUrl?: string
	githubUrl?: string
	websiteUrl?: string
	bio?: string
}

let staffCache: { expiresAt: number; staff: StaffMember[] } | null = null

const normalizePositionName = (value: string) => {
	const name = value.trim()
	if (!name) return ""
	if (name === "Infrastructure Team") return "Infrastructure"
	return name
}

const isStaffMember = (user: AuthentikUser) => {
	const groupNames = (user.groups_obj ?? []).map((group) =>
		normalizePositionName(group.name ?? "").toLowerCase()
	)
	const isInternal = !user.type || user.type === "internal"
	return (
		isInternal &&
		groupNames.includes(AUTHENTIK_STAFF_GROUP_NAME.toLowerCase()) &&
		!groupNames.includes(AUTHENTIK_GUEST_GROUP_NAME.toLowerCase())
	)
}

const toStaffMember = (user: AuthentikUser): StaffMember | null => {
	if (!isStaffMember(user)) return null
	if (user.attributes?.hidden === true || user.attributes?.hidden === "true")
		return null

	const discord = user.attributes?.discord ?? {}
	const discordId = discord.id ?? user.attributes?.discord_id
	if (!discordId) return null

	const excluded = new Set([
		AUTHENTIK_STAFF_GROUP_NAME.toLowerCase(),
		AUTHENTIK_GUEST_GROUP_NAME.toLowerCase()
	])
	const positions = [
		...new Set(
			(user.groups_obj ?? []).flatMap((group) => {
				const name = normalizePositionName(group.name ?? "")
				if (!name || excluded.has(name.toLowerCase())) return []
				const isPublic =
					group.attributes?.public === true ||
					group.attributes?.public === "true"
				return isPublic ? [name] : []
			})
		)
	]
	if (positions.length === 0) return null

	const username =
		discord.display_name ||
		discord.global_name ||
		user.attributes?.display_name ||
		user.name ||
		discord.username ||
		user.username ||
		"Unknown User"

	return {
		id: discordId,
		positions,
		username: username || "",
		hierarchyPosition: positions.some((name) => name === "Core Team")
			? -1
			: 9999,
		avatarUrl: discord.avatar_url ?? user.attributes?.avatar,
		githubUrl:
			user.attributes?.github_username &&
			/^[A-Za-z\d](?:-?[A-Za-z\d]){0,38}$/.test(
				user.attributes?.github_username
			)
				? `https://github.com/${user.attributes?.github_username}`
				: undefined,
		websiteUrl: user.attributes?.website?.startsWith("http")
			? user.attributes.website
			: undefined,
		bio: user.attributes?.bio?.trim() || undefined
	}
}

const fetchStaffPage = (
	token: string,
	users: AuthentikUser[] = [],
	page = 1
): Promise<StaffMember[] | null> =>
	fetch(
		`${AUTHENTIK_USERS_URL}?page=${page}&page_size=${AUTHENTIK_PAGE_SIZE}`,
		{
			headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
			signal: AbortSignal.timeout(10_000)
		}
	)
		.then(async (res) => {
			if (!res.ok) return null
			const parsed = (await res.json()) as {
				results?: AuthentikUser[]
				pagination?: { next?: number | string | null }
			}
			const allUsers = users.concat(parsed.results ?? [])
			const next = parsed.pagination?.next
			const nextPage =
				typeof next === "string"
					? Number(next)
					: typeof next === "number"
						? next
						: undefined
			const hasMore =
				typeof nextPage === "number" &&
				Number.isFinite(nextPage) &&
				nextPage > page &&
				(parsed.results ?? []).length >= AUTHENTIK_PAGE_SIZE
			return hasMore ? fetchStaffPage(token, allUsers, nextPage) : allUsers
		})
		.then((allUsers) =>
			allUsers
				? allUsers
						.flatMap((user) => {
							const member = toStaffMember(user)
							return member ? [member] : []
						})
						.sort((a, b) => a.hierarchyPosition - b.hierarchyPosition)
				: null
		)
		.catch(() => null)

const json = (data: unknown, init?: ResponseInit) =>
	new Response(JSON.stringify(data), {
		...init,
		headers: {
			"content-type": "application/json",
			...init?.headers
		}
	})

const escapeHtml = (value = "") =>
	value
		.replaceAll("&", "&amp;")
		.replaceAll('"', "&quot;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")

type PageMetadata = {
	title?: string
	description?: string
}

const metadataTags = ({
	title = "Buape Studios",
	description
}: PageMetadata) => {
	const safeTitle = escapeHtml(title)
	const safeDescription = escapeHtml(description)
	const descriptionTags = description
		? `
		<meta name="description" content="${safeDescription}" />
		<meta name="twitter:description" content="${safeDescription}" />`
		: ""

	return `
		<title>${safeTitle}</title>${descriptionTags}
		<meta name="twitter:card" content="summary" />
		<meta name="twitter:title" content="${safeTitle}" />
		<meta name="twitter:image" content="https://cdn.buape.com/buape_circle.png" />`
}

async function pageMetadata(url: URL): Promise<PageMetadata> {
	if (url.pathname === "/team") {
		return {
			title: "The Team Behind the Screen",
			description:
				"Meet the Buape Studios team — the engineers, designers, moderators and support staff who bring our products to life."
		}
	}

	if (url.pathname === "/" || url.pathname === "/branding") {
		return {
			title: url.pathname === "/branding" ? "Branding Guide" : "Buape Studios",
			description:
				url.pathname === "/branding"
					? "Last updated: October 25, 2025"
					: "Buape Studios is a development studio committed to producing quality applications and empowering the next generation of developers, home of Kiai and MessageKit."
		}
	}

	const blogMatch = url.pathname.match(/^\/blog\/([^/]+)$/)
	if (blogMatch?.[1]) {
		const { data, response } = await docket.GET(
			"/api/content/{slug}/{entrySlug}",
			{
				path: {
					slug: "blog",
					entrySlug: decodeURIComponent(blogMatch[1])
				}
			}
		)
		if (!response.ok || !data) return {}
		const date = new Intl.DateTimeFormat("en-US", {
			month: "long",
			day: "numeric",
			year: "numeric",
			timeZone: "America/New_York"
		}).format(new Date(data.publishedAt))
		const description =
			typeof data.frontmatter.description === "string"
				? data.frontmatter.description
				: ""
		return {
			title: `Blog: ${data.title}`,
			description: `${description}\n\nWritten by ${data.author?.name || "Buape"} on ${date}`
		}
	}

	const slug = decodeURIComponent(url.pathname.slice(1))
	if (!slug || slug.includes("/")) return {}
	const { data, response } = await docket.GET(
		"/api/content/{slug}/{entrySlug}",
		{
			path: { slug: "pages", entrySlug: slug }
		}
	)
	return response.ok && data
		? {
				title: data.title,
				description:
					typeof data.frontmatter.description === "string"
						? data.frontmatter.description
						: " "
			}
		: {}
}

const SITE_URL = "https://www.buape.com"

async function getLlmsTxt(): Promise<string> {
	const blogEntries = await docket
		.GET("/api/content/{slug}", { path: { slug: "blog" } })
		.then(({ data, response }) => (response.ok && data ? data.entries : []))
		.catch(() => [])

	const productLines = projects.map(
		(project) => `- [${project.name}](${project.link}): ${project.body}`
	)
	const blogLines = blogEntries.map(
		(entry) =>
			`- [${entry.title}](${SITE_URL}/blog/${entry.slug})${
				entry.summary ? `: ${entry.summary}` : ""
			}`
	)

	return `# Buape Studios

Buape Studios, LLC is a development studio committed to producing quality applications and empowering the next generation of developers. Its products include Discord bots, frameworks, and community tools.

## Site map

- [Home](${SITE_URL}): Overview of Buape Studios.
- [The Team](${SITE_URL}/team): The people behind Buape Studios.
- [Brand assets](${SITE_URL}/branding): Branding guide for Buape Studios.
- [Terms of Service](${SITE_URL}/terms): Terms governing Buape services.

## Products

${productLines.join("\n")}

## Blog

${blogLines.join("\n")}
`
}

async function withMetadata(request: Request, env: Env) {
	const url = new URL(request.url)
	const response = await env.ASSETS.fetch(request)
	const html = await response.text()
	const tags = metadataTags(await pageMetadata(url))

	return new Response(
		html
			.replace("<title>Buape Studios</title>", "")
			.replace("<!--buape-metadata-->", tags),
		{
			status: response.status,
			headers: response.headers
		}
	)
}

async function getStaff(env: Env) {
	const token = env.AUTHENTIK_API_TOKEN?.trim()
	if (!token) return json({ error: "Staff data not found" }, { status: 404 })

	if (staffCache && Date.now() < staffCache.expiresAt) {
		return json({ data: { staff: staffCache.staff } })
	}

	const staff = await fetchStaffPage(token)
	if (!staff || staff.length === 0) {
		return json({ error: "Staff data not found" }, { status: 404 })
	}

	staffCache = { expiresAt: Date.now() + STAFF_CACHE_TTL_MS, staff }
	return json({ data: { staff } })
}

export default {
	async fetch(request: Request, env: Env) {
		const url = new URL(request.url)

		try {
			if (url.pathname === "/blog")
				return Response.redirect(`${url.origin}/#blog`)
			if (url.pathname === "/privacy-policy") {
				return Response.redirect(`${url.origin}/terms#5-privacy-policy`)
			}
			if (url.pathname === "/api/staff") return getStaff(env)
			if (url.pathname === "/api" || url.pathname.startsWith("/api/"))
				return json({ error: "Not found" }, { status: 404 })
			if (/^\/old-(?:blog|pages)(?:\/|$)/.test(url.pathname))
				return new Response("Not found", { status: 404 })
			if (url.pathname === "/llms.txt") {
				return new Response(await getLlmsTxt(), {
					headers: { "content-type": "text/markdown; charset=utf-8" }
				})
			}
			// Anything multi-segment that is not an asset, API, or a blog entry
			// is not a route — respond with a real 404 instead of SPA fallback.
			const segments = url.pathname.split("/").filter(Boolean)
			const knownPath =
				(segments[0] === "assets" && segments.length === 2) ||
				(segments[0] === "blog" && segments.length === 2) ||
				(segments[0] === "docket" && segments.length === 3)
			if (segments.length > 1 && !knownPath) {
				return json({ error: "Not found" }, { status: 404 })
			}
			if (
				request.method === "GET" &&
				request.headers.get("accept")?.includes("text/html")
			) {
				return withMetadata(request, env)
			}
			return env.ASSETS.fetch(request)
		} catch (error) {
			console.error(error)
			return json({ error: "Internal server error" }, { status: 500 })
		}
	}
}
