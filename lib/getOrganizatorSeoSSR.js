import axios from "axios";

export async function getOrganizatorSeoSSR(slug) {
  try {

    const isProd = process.env.NODE_ENV === "production";

    const baseUrl = isProd
      ? "https://goconf.ru/backend"
      : "https://goconf.ru/backend";

    const res = await axios.get(`${baseUrl}/wp-json/org/v2/simple/?slug=${slug}`);
    return res.data?.seo || {};
  } catch (err) {
    console.error("SEO SSR fetch error:", err.message);
    return {};
  }
}
