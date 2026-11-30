import { getEventSeo } from "@/lib/getEventSeo";
import { getBaseUrl } from "@/lib/getBaseUrl";
import { getApiUrl } from "@/functions/functions";
import EventClient from "./EventClient";
import { notFound } from "next/navigation";

export const dynamic = 'force-dynamic';
export const dynamicParams = true;

function normalizeSlug(slug) {
	if (!slug) return null;
	return Array.isArray(slug) ? slug[0] : slug;
}

export async function generateMetadata({ params }) {
	try {
		const slug = normalizeSlug(params.slug);
		if (!slug) return {};

		const seo = await getEventSeo(slug);
		const baseUrl = await getBaseUrl();

		if (!seo) {
			return {
				title: "Мероприятие",
				description: "Описание мероприятия",
			};
		}

		return {
			title: seo.title || "Мероприятие",
			description: seo.description || "Описание мероприятия",
			metadataBase: new URL(baseUrl),
			alternates: {
				canonical: `/event/${slug}`,
			},
			openGraph: {
				title: seo.title,
				description: seo.description,
				url: `/event/${slug}`,
				images: [
					{
						url: seo.image || `${baseUrl}/images/svg/logo.svg`,
						width: 928,
						height: 342,
						alt: seo.title || "Изображение мероприятия",
					},
				],
			},
			twitter: {
				card: "summary_large_image",
				title: seo.title,
				description: seo.description,
				images: [seo.image || `${baseUrl}/images/svg/logo.svg`],
			},
		};
	} catch (error) {
		console.error("Error generating metadata:", error);
		return {
			title: "Мероприятие",
			description: "Описание мероприятия",
		};
	}
}

async function getEventData(slug) {
	try {
		const response = await fetch(
			getApiUrl(
				`/backend/wp-json/events/v2/single/?slug=${encodeURIComponent(
					slug,
				)}`,
			),
			{ cache: 'no-store' },
		);

		if (!response.ok) return null;

		return await response.json();
	} catch (error) {
		console.error("Error fetching event data:", error);
		return null;
	}
}

async function getInterestingEvents() {
	try {
		const response = await fetch(
			getApiUrl("/backend/wp-json/events/v2/interesting-events/"),
			{ cache: 'no-store' },
		);

		if (!response.ok) return null;

		return await response.json();
	} catch (error) {
		console.error("Error fetching interesting events:", error);
		return null;
	}
}

async function getSimilarEvents(id) {
	try {
		const response = await fetch(
			getApiUrl(`/backend/wp-json/events/v2/similar-events/?id=${id}`),
			{ cache: 'no-store' },
		);

		if (!response.ok) return { items: [] };

		return await response.json();
	} catch (error) {
		console.error("Error fetching similar events:", error);
		return { items: [] };
	}
}

export default async function EventPage({ params }) {
	const slug = normalizeSlug(params.slug);

	if (!slug) {
		notFound();
	}

	const eventData = await getEventData(slug);

	if (!eventData) {
		notFound();
	}

	console.log('Event page response:', eventData);

	const [interestingEvents, similarEvents] = await Promise.all([
		getInterestingEvents(),
		getSimilarEvents(eventData?.data?.ID),
	]);

	return (
		<EventClient
			initialData={eventData}
			initialInterestingEvents={interestingEvents}
			initialSimilarEvents={similarEvents?.items || []}
		/>
	);
}
