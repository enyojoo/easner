import Link from "next/link"
import { Headline } from "@/components/ds/headline"
import { MARKETING_BODY_TEXT } from "@/lib/marketing/layout-constants"
import { BLOG_PATH } from "@/lib/blog/config"
import { getHomePosts } from "@/lib/blog/queries"
import { cn } from "@/lib/utils"
import { INDEX_SUBHEAD, INDEX_TITLE } from "./index-view"
import { PostCard } from "./post-card"

/**
 * Homepage teaser: the same featured posts the blog index leads with. Renders nothing when there are no posts
 * (or the blog cannot be read), so the homepage never shows an empty state.
 */
export async function HomeBlog() {
  const posts = await getHomePosts()
  if (posts.length === 0) return null
  return (
    <section className="bg-web-canvas py-16 md:py-24" aria-labelledby="home-blog">
      <div className="mx-auto grid w-full max-w-7xl justify-items-center gap-4 px-4 sm:px-6 lg:px-8">
        <Headline id="home-blog" level="section" className="text-center">
          {INDEX_TITLE}
        </Headline>
        <p className={cn("max-w-2xl text-center text-web-body", MARKETING_BODY_TEXT)}>{INDEX_SUBHEAD}</p>
        <Link href={BLOG_PATH} className="font-semibold text-web-link underline underline-offset-4">
          All posts
        </Link>
      </div>
      <div
        className={cn(
          "mx-auto mt-10 grid w-full max-w-7xl gap-x-7 gap-y-10 px-4 sm:px-6 lg:px-8",
          posts.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : posts.length === 2 ? "sm:grid-cols-2" : "max-w-xl",
        )}
      >
        {posts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  )
}
