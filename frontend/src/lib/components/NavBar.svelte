<script lang="ts">
    let showFav = false;


    function showFavourites() {
        showFav = !showFav;
    };
</script>


<div
	class="flex max-h-[800px] w-fit max-w-6xl flex-col rounded-2xl bg-[#4f8fb9] p-2 shadow-2xl mb-3"
>

    <div class="flex justify-center space-x-4 w-full max-w-6xl">
      <button
        class="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl font-semibold shadow-lg transition duration-300 ease-in-out"

      >Add New Place
      </button>

<button
	on:click={showFavourites}
	class="px-4 py-2 rounded-xl font-semibold transition-all duration-200 flex items-center space-x-2"
	class:bg-red-700={showFav}
	class:bg-red-400={!showFav}
	class:shadow-inner={showFav}
	class:shadow-lg={!showFav}
	class:translate-y-[1px]={showFav}
>Favourites</button>
    </div>

</div>