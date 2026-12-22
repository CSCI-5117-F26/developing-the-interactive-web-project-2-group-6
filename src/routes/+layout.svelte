<script lang="ts">
	import { page } from '$app/state';
	import { asset, resolve } from '$app/paths';
	import './layout.css';

	import House from '@lucide/svelte/icons/house';
	import Droplet from '@lucide/svelte/icons/droplet';
	import Leaf from '@lucide/svelte/icons/leaf';
	import UserRound from '@lucide/svelte/icons/user-round';

	import favicon from '#lib/assets/rootine-favicon.png';
	import mascot from '#lib/assets/rootine-mascot.webp';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const navLinks = [
		{ label: 'Home', href: '/', icon: House },
		{ label: 'Care', href: '/todo', icon: Droplet },
		{ label: 'Plants', href: '/plants/manage', icon: Leaf },
		{ label: 'Profile', href: '/profile', icon: UserRound }
	] as const;
</script>

<svelte:head>
	<title>Rootine</title>
	<link rel="icon" type="image/png" href={favicon} />
	<link rel="apple-touch-icon" href={asset('rootine-icon-512.png')} />
	<link rel="manifest" href={asset('manifest.json')} />
	<meta name="theme-color" content="#1a4447" />
	<meta name="apple-mobile-web-app-capable" content="yes" />
	<meta name="apple-mobile-web-app-title" content="Rootine" />
</svelte:head>

{#if data.user}
	<div class="mx-auto min-h-dvh w-full max-w-md sm:max-w-2xl lg:max-w-6xl">
		<!-- Shared header -->
		<header
			class="flex items-center justify-between gap-3 px-4 py-3
				lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-6 lg:py-4"
		>
			<a href={resolve('/')} class="flex items-center gap-2 lg:justify-self-start">
				<span class="flex size-11 items-center justify-center rounded-xl bg-main-100 p-1">
					<img src={mascot} alt="" class="size-full object-contain" />
				</span>

				<span class="font-heading text-2xl font-extrabold tracking-tight text-main-900">
					rootine<span class="text-main-500">.</span>
				</span>
			</a>

			<!-- Responsive navigation -->
			<nav
				class="fixed inset-x-0 bottom-0 z-50 mx-auto grid w-full max-w-md
					grid-cols-4 border-t border-main-100 bg-white/95 pb-[env(safe-area-inset-bottom)]
					shadow-sm backdrop-blur sm:max-w-2xl
					lg:static lg:z-auto lg:flex lg:w-auto lg:max-w-none lg:gap-1
					lg:rounded-2xl lg:border lg:p-1 lg:shadow-none"
				aria-label="Main navigation"
			>
				{#each navLinks as link (link.href)}
					{@const active =
						link.href === '/plants/manage'
							? page.route.id?.startsWith('/plants/') === true
							: page.route.id === link.href}

					<a
						href={resolve(link.href)}
						aria-current={active ? 'page' : undefined}
						class="flex min-h-18 flex-col items-center justify-center gap-1
							px-1 py-2 text-xs transition-colors
							lg:min-h-0 lg:flex-row lg:gap-2 lg:rounded-xl lg:px-4 lg:text-sm
							{active
							? 'font-bold text-main-800 lg:bg-main-100'
							: 'font-medium text-slate-500 hover:text-main-800 lg:hover:bg-main-50'}"
					>
						<span
							class="flex h-8 w-12 items-center justify-center rounded-xl
								lg:size-auto
								{active ? 'bg-main-100 lg:bg-transparent' : ''}"
						>
							<link.icon size={20} strokeWidth={1.8} aria-hidden="true" />
						</span>

						{link.label}
					</a>
				{/each}
			</nav>

			<a
				href={resolve('/profile')}
				aria-label="Your profile"
				class="flex size-10 shrink-0 items-center justify-center overflow-hidden
					rounded-full border border-main-200 bg-main-100 font-semibold
					text-main-800 lg:justify-self-end"
			>
				{#if data.user.image}
					<img src={data.user.image} alt="" class="size-full object-cover" />
				{:else}
					{data.user.name?.trim().charAt(0).toUpperCase() || '?'}
				{/if}
			</a>
		</header>

		<!-- Page content -->
		<div class="app-content-with-nav">
			{@render children()}
		</div>
	</div>
{:else}
	{@render children()}
{/if}
