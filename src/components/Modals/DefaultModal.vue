<script setup>
import {watch} from "vue";

const props = defineProps({
	show: Boolean,
	width: {
		type: String,
		default: '50vw'
	},
	height: {
		type: String,
		default: '60vw'
	}
})

const emit = defineEmits(
	{
		closeModal: null
	}
)

const handleCloseModal = () => {
	console.log('close modal')
	emit('closeModal')
}

watch(() => props.show, (newVal) => {
	if (newVal) {
		document.documentElement.style.setProperty('--modal-width', props.width)
		document.documentElement.style.setProperty('--modal-height', props.height)
	}
})
</script>

<template>
	<teleport
		to="body"
	>
		<div class="perspective-container">
			<transition name="modal">
				<div
					v-if="props.show"
					class="modal-container"
				>
					<div class="modal-header">
						<slot name="title" />
					</div>
					<div class="modal-content">
						<slot name="content" />
					</div>
				</div>
			</transition>
			<transition name="overlay">
				<div
					v-if="props.show"
					class="modal-overlay"
					@click="handleCloseModal"
				/>
			</transition>
		</div>
	</teleport>
</template>

<style scoped>
.perspective-container{
	perspective: 1000px;
	width:0;
	height: 0;
	top: 45%;
	left: 50%;
	position: fixed;
}

.modal-container{
	position: relative;
	transform: translate(-50%, -50%) translateZ(100px);
	background-color: var(--color-background-secondary);
	border-radius: 16px;
	box-shadow: 0 2px 8px rgba(0, 0, 0, 0.26);
	transform-style: preserve-3d;
	transform-origin: 0 90% 0;
	width: var(--modal-width);
	max-width: 1200px;
	height: var(--modal-height);
	max-height: 1000px;
	z-index: 100;
	display: flex;
	flex-direction: column;
	font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;
}

.modal-overlay{
	top: 0;
	left: 0;
	width: 200vw;
	height: 200vh;
	background-color: rgba(0, 0, 0, 0.25);
	backdrop-filter: blur(5px);
	transform: translateZ(0) translate(-75%, -75%);
	z-index: 99;
}

/* Modal 动画 */
.modal-enter-active,
.modal-leave-active {
	transition: all 0.5s cubic-bezier(0,0,0,1);
	transform: rotate3d(1, 0, 0, 0deg) translate(-50%, -50%) translateZ(100px);
}

.modal-enter-from,
.modal-leave-to {
	transform: rotate3d(1, 0, 0, 5deg) translate(-50%, -50%) translateZ(100px);
	opacity: 0;
}

/* Overlay 动画 */
.overlay-enter-active,
.overlay-leave-active{
	transition: all 0.5s cubic-bezier(0,0,0,1);
	opacity: 1;
}

.overlay-enter-from,
.overlay-leave-to{
	opacity: 0;
}

.modal-header{
	padding: 20px 24px;
	border-top-left-radius: 12px;
	border-top-right-radius: 12px;
	font-size: 2rem;
	font-weight: 500;
	text-align: left;
	color: var(--color-text);
}

.modal-content{
	padding: 0 24px;
	text-align: left;
	font-size: 1.6rem;
	flex: 1;
	overflow: hidden;
}
</style>