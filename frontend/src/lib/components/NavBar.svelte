<script lang="ts">
	import { goto } from '$app/navigation';
	export let showFav = false;
	export let onToggleFav: () => void;
	export let onAdd: () => void;

	function logout() {
		localStorage.removeItem('pb_token');
		goto('/login');
	}
</script>

<div
	class="mb-3 flex max-h-[800px] w-fit max-w-6xl flex-col rounded-2xl bg-[#4f8fb9] p-2 shadow-2xl"
>
	<div class="flex w-full max-w-6xl justify-center space-x-4">
		<button
			on:click={onAdd}
			class="rounded-xl bg-green-500 px-4 py-2 font-semibold text-white shadow-lg transition duration-300 ease-in-out hover:bg-green-600"
			>Add new city
		</button>

		<button
			on:click={() => {
				onToggleFav();
				showFav = !showFav;
			}}
			class="flex items-center space-x-2 rounded-xl px-4 py-2 font-semibold text-white transition-all duration-200"
			class:hover:none={showFav}
			class:hover:bg-amber-500={!showFav}
			class:bg-amber-600={showFav}
			class:bg-amber-400={!showFav}
			class:shadow-inner={showFav}
			class:shadow-lg={!showFav}
			class:translate-y-[1px]={showFav}
		>
			Favourites
		</button>

		<button
			on:click={logout}
			class="flex items-center space-x-2 rounded-xl bg-red-400 px-4 py-2 font-semibold transition-all duration-200 hover:bg-red-600"
			>Logout</button
		>
	</div>
</div>
