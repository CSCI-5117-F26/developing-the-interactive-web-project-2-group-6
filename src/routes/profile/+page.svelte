<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<div class="profile">
	<header class="profile-header">
		<img class="avatar" src={data.user.avatarUrl ?? '/images/defaultpfp.svg'} />
		<div>
			<p class="username">{data.user.name ?? 'Sign in'}</p>
			{#if data.user.email}<p class="email">{data.user.email}</p>{/if}
		</div>
	</header>

	<ul class="settings">
		<li>
			<span>Location</span>
			<select class="value" value={data.settings.location}>
				<option value="US">United States</option>
				<option value="MX">Mexico</option>
				<option value="CA">Canada</option>
			</select>
		</li>

		<li>
			<span>Climate</span>
			<select class="value" value={data.settings.climate}>
				<option value="temperate">Temperate</option>
				<option value="dry">Dry</option>
				<option value="continental">Continental</option>
			</select>
		</li>

		<li>
			<label class="row">
				<span>Appearance</span>
				<select class="value" value={data.settings.appearance}>
					<option value="light">Light</option>
					<option value="dark">Dark</option>
				</select>
			</label>
		</li>

		<li>
			<label class="row">
				<span>Notifications</span>
				<input type="checkbox" role="switch" checked={data.settings.notifications} />
			</label>
		</li>
	</ul>

	<button class="logout" type="button">Log Out</button>
</div>

<style>
	.profile {
		min-height: 100dvh;
		padding: 1rem;
		padding-bottom: calc(1rem + env(safe-area-inset-bottom));
		display: flex;
		flex-direction: column;
		gap: 1.5rem;
		max-width: 40rem;
		margin-inline: auto;
	}

	.profile-header {
		display: flex;
		align-items: center;
		gap: 1rem;
		padding-top: env(safe-area-inset-top);
	}
</style>
