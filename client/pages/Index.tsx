import Layout from "@/components/site/Layout";
import { Hero, InstagramGrid, BlogPreview } from "@/components/site/HomeSections";

export default function Index() {
  return (
    <Layout>
      <Hero />
      <InstagramGrid />
      <BlogPreview />
    </Layout>
  );
}
