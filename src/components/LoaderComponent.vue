<script setup>

</script>

<template>
	<div class="loading-cell">
		<div class="loader"></div>
		<span><slot /></span>
	</div>
</template>

<style scoped>
.loading-cell{
	height: 200px;
	text-align: center;
	color: var(--color-text-secondary);
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	gap: 16px;
}

.loading-cell, .empty-cell span {
	font-size: 13px;
	color: var(--color-text-secondary);
}

.loader {
	width: 40px;
	height: 40px;
	border: 4px solid var(--color-background-lighter);
	border-radius: 50%;
	border-top: 4px solid var(--color-nju);
	animation: spin 1s linear infinite;
}

@keyframes spin {
	0% {
		transform: rotate(0deg);
	}
	100% {
		transform: rotate(360deg);
	}
}

</style>