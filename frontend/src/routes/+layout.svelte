<script lang="ts">
	import '../app.css';
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';

	let { children } = $props();

	onMount(() => {
		const token = localStorage.getItem('pb_token');
		if (!token && window.location.pathname !== '/login') {
			goto('/login');
		}
	});
</script>

{@render children()}
