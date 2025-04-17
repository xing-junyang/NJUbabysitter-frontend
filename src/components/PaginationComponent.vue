<script setup>
const props = defineProps({
	currentPage: {
		type: Number,
		required: true
	},
	totalPages: {
		type: Number,
		required: true
	}
});

const emit = defineEmits(['page-change']);

const changePage = (page) => {
	if (page === props.currentPage) return;
	if (page < 1 || page > props.totalPages) return;
	emit('page-change', page);
};

const pageNumbers = () => {
	const pages = [];
	const showPages = 5;
	let startPage = Math.max(1, props.currentPage - Math.floor(showPages / 2));
	let endPage = Math.min(props.totalPages, startPage + showPages - 1);

	if (endPage - startPage + 1 < showPages) {
		startPage = Math.max(1, endPage - showPages + 1);
	}

	for (let i = startPage; i <= endPage; i++) {
		pages.push(i);
	}

	return pages;
};
</script>

<template>
	<div class="pagination" v-if="totalPages > 1">
		<button
			class="page-btn first-page"
			@click="changePage(1)"
			:disabled="currentPage === 1"
			:class="{ disabled: currentPage === 1 }"
		>
			<i class="fa-solid fa-angles-left"></i>
		</button>

		<button
			class="page-btn prev-page"
			@click="changePage(currentPage - 1)"
			:disabled="currentPage === 1"
			:class="{ disabled: currentPage === 1 }"
		>
			<i class="fa-solid fa-angle-left"></i>
		</button>

		<div class="page-numbers">
			<button
				v-for="page in pageNumbers()"
				:key="page"
				class="page-number"
				:class="{ active: page === currentPage }"
				@click="changePage(page)"
			>
				{{ page }}
			</button>
		</div>

		<button
			class="page-btn next-page"
			@click="changePage(currentPage + 1)"
			:disabled="currentPage === totalPages"
			:class="{ disabled: currentPage === totalPages }"
		>
			<i class="fa-solid fa-angle-right"></i>
		</button>

		<button
			class="page-btn last-page"
			@click="changePage(totalPages)"
			:disabled="currentPage === totalPages"
			:class="{ disabled: currentPage === totalPages }"
		>
			<i class="fa-solid fa-angles-right"></i>
		</button>
	</div>
</template>

<style scoped>
.pagination {
	display: flex;
	align-items: center;
	justify-content: center;
	margin: 24px 0;
	gap: 6px;
}

.page-btn, .page-number {
	display: flex;
	align-items: center;
	justify-content: center;
	min-width: 36px;
	height: 36px;
	border-radius: 8px;
	border: 1px solid var(--color-border);
	background-color: var(--color-background-secondary);
	color: var(--color-text);
	cursor: pointer;
	transition: all 0.2s ease;
}

.page-number {
	font-size: 14px;
	font-weight: 500;
}

.page-btn:hover, .page-number:hover {
	background-color: var(--color-background-lighter);
	border-color: var(--color-border-hover);
}

.page-number.active {
	background-color: var(--color-nju);
	color: var(--color-text);
	border-color: var(--color-nju);
}

.page-btn.disabled {
	opacity: 0.5;
	cursor: not-allowed;
	pointer-events: none;
}

.page-numbers {
	display: flex;
	gap: 6px;
	margin: 0 6px;
}
</style>