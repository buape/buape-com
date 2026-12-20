import { useLoaderData } from "react-router"
import { JoinTheTeam } from "~/components/home/Content"
import { BsDiscord, FaGithub, FaGlobe } from "~/components/icons"
import { Button } from "~/components/ui/button"
import { getStaff } from "~/lib/api"
import { cn } from "~/lib/utils"

const teamGroups = [
	{ id: "core", role: "Core Team", label: "Core Team" },
	{ id: "kiai", role: "Kiai Developer", label: "Kiai" },
	{ id: "messagekit", role: "Message Kit Developer", label: "Message Kit" },
	{ id: "orbit", role: "Orbit Team", label: "Orbit" },
	{ id: "support", role: "Support Team", label: "Support" },
	{ id: "moderation", role: "Moderators", label: "Moderation" }
] as const

type StaffMember = {
	id: string
	positions: string[]
	username?: string
	avatarUrl?: string
	githubUrl?: string
	websiteUrl?: string
	bio?: string
}

type TeamGroup = {
	id: string
	label: string
	members: {
		id: string
		username: string
		avatarUrl: string
		githubUrl?: string
		websiteUrl?: string
		bio?: string
	}[]
}

const organizeTeams = (staff: StaffMember[]): TeamGroup[] => {
	const seen = new Set<string>()
	const members = staff
		.filter((x) => /^\d{17,20}$/.test(x.id) && !seen.has(x.id))
		.flatMap((member) => {
			const positions = member.positions.map((position) =>
				position.trim().toLowerCase()
			)
			const group = teamGroups.find(({ role }) =>
				positions.includes(role.toLowerCase())
			)
			if (!group) return []
			seen.add(member.id)
			return [
				{
					groupId: group.id,
					id: member.id,
					username: member.username || member.id,
					avatarUrl:
						member.avatarUrl || "https://cdn.buape.com/buape_circle.png",
					githubUrl: member.githubUrl,
					websiteUrl: member.websiteUrl,
					bio: member.bio
				}
			]
		})

	return teamGroups.map(({ id, label }) => ({
		id,
		label,
		members: members.filter((member) => member.groupId === id)
	}))
}

export async function teamLoader() {
	const staffList = await getStaff().catch(() => undefined)
	return { groups: staffList ? organizeTeams(staffList.data.staff) : undefined }
}

export default function TeamPage() {
	const { groups } = useLoaderData() as Awaited<ReturnType<typeof teamLoader>>

	return (
		<div>
			<section className="w-screen bg-[#101013] border border-gray py-20">
				<div className="max-w-full flex flex-col gap-10 text-center items-center justify-center px-6 lg:px-48">
					<span className="text-3xl font-bold text-buape-bright">
						Meet the Team
					</span>
					<p className="text-white text-lg font-normal">
						With our team consisting of everything from engineers and marketing
						professionals to designers and community moderators - we work
						tirelessly behind the scenes to bring our products to life.
					</p>
					{!groups ? (
						<p className="text-gray-400 text-sm" role="status">
							The team roster is temporarily unavailable.
						</p>
					) : (
						<div className="mt-2 flex w-full max-w-6xl flex-col gap-12">
							{groups.map((group) =>
								group.members.length > 0 ? (
									<section
										aria-labelledby={`buape-team-${group.id}`}
										className="flex flex-col gap-5"
										key={group.id}
									>
										<h2
											id={`buape-team-${group.id}`}
											className="text-2xl font-bold text-white"
										>
											{group.label}
										</h2>
										<ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
											{group.members.map(
												({
													id,
													username,
													avatarUrl,
													githubUrl,
													websiteUrl,
													bio
												}) => (
													<li
														className="flex h-full flex-col gap-4 rounded-xl border border-gray bg-dark p-5 text-left"
														key={id}
													>
														<div className="flex min-w-0 items-center gap-3">
															<img
																src={avatarUrl}
																alt={`${username}'s avatar`}
																className="size-12 rounded-full"
															/>
															<h3 className="min-w-0 break-words text-lg font-bold text-white">
																<bdi>{username}</bdi>
															</h3>
														</div>
														{bio ? (
															<p className="text-sm text-wrap break-words whitespace-pre-line text-gray-400">
																{bio}
															</p>
														) : null}
														<div className="mt-auto flex flex-wrap gap-2">
															{[
																{
																	label: "Discord",
																	href: `https://discord.com/users/${id}`,
																	icon: BsDiscord,
																	iconClassName: "fill-current"
																},
																{
																	label: "GitHub",
																	href: githubUrl,
																	icon: FaGithub
																},
																{
																	label: "Website",
																	href: websiteUrl,
																	icon: FaGlobe
																}
															].map(
																({ label, href, icon: Icon, iconClassName }) =>
																	href ? (
																		<a
																			aria-label={`${label} for ${username}`}
																			href={href}
																			key={label}
																			rel="noopener noreferrer"
																			target="_blank"
																		>
																			<Button
																				className={cn("gap-2 px-3")}
																				size={"sm"}
																				variant={"outline"}
																			>
																				<Icon
																					aria-hidden="true"
																					className={cn(
																						"text-base",
																						iconClassName
																					)}
																				/>
																				{label}
																			</Button>
																		</a>
																	) : null
															)}
														</div>
													</li>
												)
											)}
										</ul>
									</section>
								) : null
							)}
						</div>
					)}
				</div>
			</section>
			<JoinTheTeam />
		</div>
	)
}
