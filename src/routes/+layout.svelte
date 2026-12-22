<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import './layout.css';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={resolve('/rootine-icon.svg')} type="image/svg+xml" />
	<link rel="apple-touch-icon" href={resolve('/icon-512.png')} />
	<link rel="manifest" href={resolve('/manifest.json')} />
	<meta name="theme-color" content="#1a4447" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-title" content="Rootine" />
</svelte:head>

<div class:app-content-with-nav={data.user !== null}>
	{@render children()}
</div>

{#if data.user}
	<nav
		class="fixed inset-x-0 bottom-0 z-50 mx-auto grid max-w-md grid-cols-3 items-center border-t border-green-200 bg-white/95 shadow-[0_-4px_12px_rgba(20,83,45,0.08)] backdrop-blur"
		style="height: calc(4rem + env(safe-area-inset-bottom)); padding-bottom: env(safe-area-inset-bottom);"
		aria-label="Main navigation"
	>
		<a
			href={resolve('/plants/[id]', { id: '1' })}
			aria-label="Plants"
			aria-current={page.url.pathname.startsWith('/plants') ? 'page' : undefined}
			class="flex h-full items-center justify-center text-green-800 transition-colors hover:text-green-600"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="size-6"
				aria-hidden="true"
			>
				<path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 10-7 10-16Z" />
				<path d="M4 21c3-5 7-8 12-11" />
			</svg>
			<span class="sr-only">Plants</span>
		</a>
		<a
			href={resolve('/')}
			aria-label="Home"
			aria-current={page.url.pathname === '/' ? 'page' : undefined}
			class="flex h-full items-center justify-center text-green-800 transition-colors hover:text-green-600"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="size-6"
				aria-hidden="true"
			>
				<path d="m3 10 9-7 9 7" />
				<path d="M5 9v11h14V9M9 20v-6h6v6" />
			</svg>
			<span class="sr-only">Home</span>
		</a>
		<a
			href={resolve('/profile')}
			aria-label="Profile"
			aria-current={page.url.pathname.startsWith('/profile') ? 'page' : undefined}
			class="flex h-full items-center justify-center text-green-800 transition-colors hover:text-green-600"
		>
			<svg
				xmlns="http://www.w3.org/2000/svg"
				viewBox="0 0 24 24"
				fill="none"
				stroke="currentColor"
				stroke-width="1.8"
				stroke-linecap="round"
				stroke-linejoin="round"
				class="size-6"
				aria-hidden="true"
			>
				<circle cx="12" cy="8" r="4" />
				<path d="M5 21a7 7 0 0 1 14 0" />
			</svg>
			<span class="sr-only">Profile</span>
		</a>
	</nav>
{/if}
