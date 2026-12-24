import type { Metadata } from "next";
import routeMap from "../../../docs/research/ifit-eg/route-map.json";
import { IfitRoutePage } from "@/components/sites/ifit-eg/ifit-routes";

type RouteParams = { slug: string[] };

function titleCase(path: string) {
  return path.split("/").filter(Boolean).at(-1)?.replace(/[_-]+/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase()) || "iFIT Egypt";
}

export const dynamicParams = true;

export function generateStaticParams(): RouteParams[] {
  const arabicPaths = routeMap.paths
    .filter((path) => path !== "/" && !path.startsWith("/ar/"))
    .map((path) => `/ar${path}`);
  return [...new Set([...routeMap.paths, ...arabicPaths])]
    .filter((path) => path !== "/")
    .map((path) => ({ slug: path.split("/").filter(Boolean) }));
}

export async function generateMetadata({ params }: { params: Promise<RouteParams> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${titleCase(slug.join("/"))} | iFIT Egypt` };
}

export default async function LocalIfitRoute({ params }: { params: Promise<RouteParams> }) {
  const { slug } = await params;
  const pathname = `/${slug.join("/")}/`;
  return <IfitRoutePage pathname={pathname} />;
}
