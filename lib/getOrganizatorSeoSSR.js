import axios from "axios";
import { getApiUrl } from "./apiUrl.mjs";

export async function getOrganizatorSeoSSR(slug) {
  try {

    const res = await axios.get(getApiUrl(`/backend/wp-json/org/v2/simple/?slug=${encodeURIComponent(slug)}`));
    return res.data?.seo || {};
  } catch (err) {
    console.error("SEO SSR fetch error:", err.message);
    return {};
  }
}
