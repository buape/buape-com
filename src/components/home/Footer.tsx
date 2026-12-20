import type { ReactNode } from "react"
import { BsDiscord, FaGithub, FaXTwitter } from "~/components/icons"
import { footerLinks } from "~/lib/data"

export type FooterLinkSection = {
	title: string
	links: FooterLink[]
}
type FooterLink = {
	text: ReactNode
	link: string
}

export function Footer({
	projects
}: {
	projects: { name: string; link?: string }[]
}) {
	return (
		<footer className="flex flex-col bg-dark w-screen gap-5 overflow-hidden">
			<div className="flex flex-col gap-8 mb-4 md:px-28 px-10 container">
				<div className="flex md:flex-row flex-col md:gap-10 py-20 justify-center">
					<div className="flex flex-col gap-2 grow shrink-0 md:mb-0 mb-10">
						<img
							src={"https://cdn.buape.com/buape_circle.png"}
							width={64}
							height={64}
							alt={"Buape Logo"}
						/>
						<span className="text-white text-2xl font-bold">
							Buape Studios, LLC
						</span>
						<span className="text-md">
							Developed by talents worldwide ⚒️
							<br />
							Loved by many around the world 🌎
						</span>
					</div>
					<div className="grow grid grid-cols-2 lg:grid-cols-3 gap-16 justify-center">
						<LinkSection
							data={{
								title: "Projects",
								links: projects
									.filter((x) => x.link !== undefined)
									.map((x) => ({ text: x.name, link: x.link! }))
							}}
						/>
						{footerLinks.map((x) => (
							<LinkSection data={x} key={x.title} />
						))}
					</div>
				</div>
				<div className="align-bottom flex flex-row">
					<div className="text-neutral-400 grow">
						© 2026 Buape Studios LLC. All rights reserved.
					</div>
					<div className="flex flex-row gap-2">
						<a
							href="https://x.com/buapestudios"
							aria-label="Buape Studios on X"
						>
							<FaXTwitter />
						</a>
						<a
							href="https://discord.gg/7MUYugRj2T"
							aria-label="Buape Studios Discord"
						>
							<BsDiscord />
						</a>
						<a
							href="https://github.com/buape"
							aria-label="Buape Studios on GitHub"
						>
							<FaGithub />
						</a>
					</div>
				</div>
			</div>
		</footer>
	)
}

function LinkSection({ data }: { data: FooterLinkSection }) {
	return (
		<div className="flex flex-col gap-6 grow">
			<div className="text-neutral-400">{data.title}</div>
			<div className="flex flex-col gap-4">
				{data.links.map((x) => (
					<a href={x.link} className="text-stone-300" key={x.link}>
						{x.text}
					</a>
				))}
			</div>
		</div>
	)
}
