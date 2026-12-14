<script lang="ts">
	import { authClient } from '#lib/auth-client.ts';
	const session = authClient.useSession();
</script>

<main class="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4 text-green-950">
	<div class="flex flex-col gap-6 rounded-xl bg-white p-6 text-center shadow-sm">
		{#if $session.data}
			<div class="flex flex-col gap-3">
				<button
					type="button"
					class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50 active:translate-y-0.5"
					onclick={async () => {
						await authClient.signOut({});
					}}
				>
					<span>Sign Out</span>
				</button>
			</div>
		{:else}
			<div class="flex flex-col gap-3">
				<button
					type="button"
					class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50 active:translate-y-0.5"
					onclick={async () => {
						await authClient.signIn.social({
							provider: 'github'
						});
					}}
				>
					<span>Continue with Github</span>
				</button>
			</div>
		{/if}
	</div>
</main>
