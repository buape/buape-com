import { Button } from "~/components/ui/button"

import GridPattern from "~/components/ui/grid-pattern"
import { cn } from "~/lib/utils"

// export function HeroBackground() {
// 	return (
// 		<div className="-z-50 absolute top-0 bg-[url('/hero-background.svg')] bg-top w-screen h-screen" />
// 	)
// }

export function Hero({ showBlog }: { showBlog: boolean }) {
	return (
		<>
			<GridPattern
				className={cn(
					"mask-[linear-gradient(to_bottom,white,transparent,transparent)]"
				)}
			/>
			<div className="relative flex size-full flex-col w-screen max-w-(--breakpoint-lg) h-dvh items-center justify-center container sm:mt-0 mt-32">
				<img
					src={"https://cdn.buape.com/buape_circle.png"}
					width={256}
					height={256}
					alt={"Buape Logo"}
					className="m-8"
				/>
				<span className="text-4xl font-bold text-buape-bright m-2">
					Buape Studios
				</span>
				<div className="text-center text-white text-xl font-normal">
					Welcome to Buape Studios, a development studio committed to{" "}
					<span className="font-bold">producing quality applications</span>, as
					well as <span className="font-bold">empowering and supporting</span>{" "}
					the <span className="font-bold"> next generation</span> of developers.
				</div>
				<div className="flex md:flex-row flex-col md:gap-6 gap-2 my-12 mb-64 md:mb-12">
					<a href={"#projects"} className="w-56">
						<Button variant={"default"} className="w-full">
							Our Projects
						</Button>
					</a>
					{showBlog ? (
						<a href={"#blog"} className="w-56">
							<Button variant={"default"} className="w-full">
								Our Blog
							</Button>
						</a>
					) : null}
					<a href={"https://discord.gg/bgASSujRMj"} className="w-56">
						<Button variant={"outline"} className="w-full">
							Join Us on Discord
						</Button>
					</a>
				</div>
			</div>
		</>
	)
}
