<script lang="ts">
	let mode = $state<'login' | 'signup'>('signup');
</script>

<main class="mx-auto flex min-h-screen max-w-md flex-col justify-center p-4 text-green-950">
	<div class="flex flex-col gap-6 rounded-xl bg-white p-6 text-center shadow-sm">
		<div class="flex flex-col gap-1">
			{#if mode === 'signup'}
				<h1 class="text-2xl font-bold text-green-900">Create an account with us</h1>
				<p class="text-sm text-green-700">Start building your plant care routine</p>
			{:else}
				<h1 class="text-2xl font-bold text-green-900">Log in</h1>
				<p class="text-sm text-green-700">below</p>
			{/if}
		</div>

		<div class="flex flex-col gap-3">
			<button
				type="button"
				class="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-green-900 shadow-sm transition hover:bg-green-50 active:translate-y-0.5"
			>
				<span class="font-bold text-green-700">G</span>
				<span>Continue with Google</span>
			</button>

			<button
				type="button"
				class="w-full cursor-pointer rounded-xl bg-green-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 active:translate-y-0.5"
			>
				Continue with Email
			</button>
		</div>

		<div class="text-sm text-green-700">
			{#if mode === 'signup'}
				Already have an account?
				<button
					type="button"
					onclick={() => (mode = 'login')}
					class="cursor-pointer font-semibold text-green-700 underline hover:text-green-900"
				>
					Log in
				</button>
			{:else}
				<button
					type="button"
					onclick={() => (mode = 'signup')}
					class="cursor-pointer font-semibold text-green-700 underline hover:text-green-900"
				>
					Create new Account
				</button>
			{/if}
		</div>
	</div>
</main>