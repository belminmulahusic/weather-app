<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	/**
	 * Gibt an, ob das Registrierungsformular angezeigt wird
	 */
	let isRegistering = false;

	/**
	 * Benutzername für Registrierung
	 */
	let username: string;

	/**
	 * Passwort für Registrierung oder Login
	 */
	let password: string;

	/**
	 * E-Mail-Adresse für Registrierung oder Login
	 */
	let email: string;

	/**
	 * Fehlermeldung zur Anzeige im UI
	 */
	let errorMessage: string = '';

	/**
	 * Gibt an, ob die Fehlermeldung angezeigt wird
	 */
	let displayError: boolean = false;

	/**
	 * Bei Komponenteneinbindung prüfen, ob bereits ein gültiges Token im LocalStorage vorhanden ist.
	 * Falls ja, automatische Weiterleitung zur Startseite.
	 */
	onMount(() => {
		const token = localStorage.getItem('pb_token');
		if (token) {
			goto('/');
		}
	});

	/**
	 * Wechselt zwischen Login- und Registrierungsansicht
	 */
	function toggleRegister() {
		isRegistering = !isRegistering;
	}

	/**
	 * Validiert die Eingabedaten im Registrierungsformular.
	 * Gibt false zurück, wenn Eingaben ungültig sind.
	 */
	function validateRegisterInput() {
		if (!username || username.trim().length === 0) {
			errorMessage = 'Username cannot be empty.';
			displayError = true;
			return false;
		}
		if (!email || email.trim().length === 0) {
			errorMessage = 'Email cannot be empty.';
			displayError = true;
			return false;
		}
		if (!password || password.trim().length === 0) {
			errorMessage = 'Password cannot be empty.';
			displayError = true;
			return false;
		}
		if (password.trim().length < 5) {
			errorMessage = 'Password must be at least 5 characters long.';
			displayError = true;
			return false;
		}

		displayError = false;
		return true;
	}

	/**
	 * Führt den Registrierungsprozess durch.
	 * Sendet die Eingaben per POST an den Server und speichert bei Erfolg das Auth-Token.
	 */
	async function register() {
		if (!validateRegisterInput()) return;

		try {
			const res = await fetch('http://localhost:3001/register', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({
					username: username.trim(),
					email: email.trim(),
					password: password.trim()
				})
			});

			if (!res.ok) {
				const error = await res.text();
				errorMessage = 'Registration failed: ' + error;
				displayError = true;
				return;
			}

			const data = await res.json();
			localStorage.setItem('pb_token', data.token);
			goto('/');
		} catch (err) {
			errorMessage = 'Registration error: ' + err;
			displayError = true;
		}
	}

	/**
	 * Führt den Login-Prozess durch.
	 * Sendet die Login-Daten per POST und speichert bei Erfolg das Auth-Token.
	 */
	async function login() {
		try {
			const res = await fetch('http://localhost:3001/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json'
				},
				body: JSON.stringify({ email, password })
			});

			if (!res.ok) {
				errorMessage = 'Password or Email incorrect';
				displayError = true;
				return;
			}

			const data = await res.json();
			localStorage.setItem('pb_token', data.token);
			goto('/');
		} catch (err) {
			console.log('Login error: ' + err);
		}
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
				{#if displayError}
					<p class="mb-4 rounded bg-red-200 px-4 py-2 text-center text-sm text-red-800 shadow">
						{errorMessage}
					</p>
				{/if}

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
				{#if displayError}
					{#if displayError}
						<p class="mb-4 rounded bg-red-200 px-4 py-2 text-center text-sm text-red-800 shadow">
							{errorMessage}
						</p>
					{/if}
				{/if}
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
			on:click={() => {
				toggleRegister();
				displayError = false;
			}}
			class="text mt-4 font-semibold text-[#7AE4FFFF] transition-colors duration-300 hover:text-[#3BB7D6FF] focus:underline focus:outline-none"
		>
			{isRegistering ? 'Already have an account? Login' : "Don't have an account? Register"}
		</button>
	</div>
</div>
