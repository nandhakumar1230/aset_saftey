import type { Metadata } from "next";
import { PageHeader } from "@/components/admin/ui";
import { PostEditor } from "@/components/admin/content/PostEditor";
import { requireStaff } from "@/lib/admin/auth";
import { publicOrigin } from "@/lib/admin/content/origin";
import { CATEGORIES } from "@/lib/blog";
import "../../../content.css";

export const metadata: Metadata = { title: "New post" };

export default async function NewPostPage() {
  await requireStaff("blog");
  return (
    <>
      <PageHeader title="New post" description="Write the article, add a cover image and a category, then publish it, or save a draft to finish later." back={{ href: "/blog", label: "All posts" }} />
      <PostEditor
        siteOrigin={await publicOrigin()}
        categories={CATEGORIES}
        initial={{
          id: null,
          title: "",
          slug: "",
          category: "",
          excerpt: "",
          dek: "",
          coverUrl: "",
          coverAlt: "",
          bodyHtml: "",
          seoTitle: "",
          seoDescription: "",
          author: "ASET College",
          publishDate: "",
          status: "draft",
          publishedAt: null,
          updatedAt: null,
          migrated: false,
          previewUrl: null,
        }}
      />
    </>
  );
}
