<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';
	let isRegistering = false;
	let username: string;
	let password: string;
	let email: string;

	onMount(() => {
		const token = localStorage.getItem('pb_token');
		if (token) {
			goto('/');
		}
	});

	function toggleRegister() {
		isRegistering = !isRegistering;
	}

	function register() {
		goto('/');
	}

	function login() {
		localStorage.setItem('pb_token', 'test');
		goto('/');
	}
</script>

<div
	class="flex min-h-screen flex-col items-center justify-center bg-[#133c55] px-4 py-6 text-white"
>
	<img src="/logo.png" alt="App Logo" class="mb-6 h-auto w-100" />
	<div class="mx-auto max-w-md rounded-xl bg-[#386fa4] p-6 text-white shadow-lg">
		{#if isRegistering}
			<h2 class="mb-4 text-2xl font-bold">Register</h2>
			<form on:submit|preventDefault={register}>
				<input
					type="text"
					bind:value={username}
					placeholder="Username"
					class="mb-3 w-full rounded-md bg-[#286297FF] px-4 py-2 text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
					required
				/>
				<input
					type="email"
					bind:value={email}
					placeholder="Email"
					class="mb-3 w-full rounded-md bg-[#286297FF] px-4 py-2 text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
					required
				/>
				<input
					type="password"
					bind:value={password}
					placeholder="Password"
					class="mb-6 w-full rounded-md bg-[#286297FF] px-4 py-2 text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
					required
				/>
				<button
					type="submit"
					class="w-full rounded-md bg-[#1ABB60FF] py-2 font-semibold transition hover:bg-[#0FA24FFF]"
				>
					Register
				</button>
			</form>
		{:else}
			<h2 class="mb-4 text-2xl font-bold">Login</h2>
			<form on:submit|preventDefault={login}>
				<input
					type="email"
					bind:value={email}
					placeholder="Email"
					class="mb-3 w-full rounded-md bg-[#286297FF] px-4 py-2 text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
					required
				/>
				<input
					type="password"
					bind:value={password}
					placeholder="Password"
					class="mb-6 w-full rounded-md bg-[#286297FF] px-4 py-2 text-white focus:ring-2 focus:ring-blue-400 focus:outline-none"
					required
				/>
				<button
					type="submit"
					class="w-full rounded-md bg-[#1ABB60FF] py-2 font-semibold transition hover:bg-[#0FA24FFF]"
				>
					Login
				</button>
			</form>
		{/if}

		<button
			type="button"
			on:click={toggleRegister}
			class="text mt-4 font-semibold text-[#7AE4FFFF] transition-colors duration-300 hover:text-[#3BB7D6FF] focus:underline focus:outline-none"
		>
			{isRegistering ? 'Already have an account? Login' : "Don't have an account? Register"}
		</button>
	</div>
</div>
