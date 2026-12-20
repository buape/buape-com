import type { FooterLinkSection } from "~/components/home/Footer"
import { BsDiscord, FaGithub, FaXTwitter } from "~/components/icons"
import { projects } from "~/lib/projects"

export { projects }

export const footerLinks: FooterLinkSection[] = [
	{
		title: "Legal",
		links: [
			{
				text: "Terms of Service",
				link: "https://buape.com/terms"
			},
			{
				text: "Privacy Policy",
				link: "https://buape.com/privacy-policy"
			},
			{
				text: "Security Policy",
				link: "https://buape.com/security"
			}
		]
	},
	{
		title: "Socials",
		links: [
			{
				text: (
					<span className="flex flex-row gap-2 items-center">
						<FaXTwitter /> Twitter / X
					</span>
				),
				link: "https://x.com/buapestudios"
			},
			{
				text: (
					<span className="flex flex-row gap-2 items-center">
						<BsDiscord /> Discord
					</span>
				),
				link: "https://discord.gg/7MUYugRj2T"
			},
			{
				text: (
					<span className="flex flex-row gap-2 items-center">
						<FaGithub /> GitHub
					</span>
				),
				link: "https://github.com/buape"
			}
		]
	}
]
