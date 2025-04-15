<template>
	<Teleport to="body">
		<Transition name="toast">
			<div
				v-if="visible"
				:class="['toast', `toast--${type}`]"
			>
				<i :class="getIconClass" />
				<slot />
			</div>
		</Transition>
	</Teleport>
</template>

<script setup>
import {ref, watch, onMounted, computed} from 'vue';

const props = defineProps({
	type: {
		type: String,
		default: 'info',
		validator: (value) => ['info', 'warning', 'success'].includes(value)
	},
	duration: {
		type: Number,
		default: 3000
	},
	show: {
		type: Boolean,
		default: false
	}
});

const emit = defineEmits(['close']);

const getIconClass = computed(() => {
	switch(props.type) {
		case 'info':
			return ['fas', 'fa-info-circle', 'toast-icon', 'toast-icon--info'];
		case 'warning':
			return ['fas', 'fa-exclamation-triangle', 'toast-icon', 'toast-icon--warning'];
		case 'success':
			return ['fas', 'fa-check-circle', 'toast-icon', 'toast-icon--success'];
		default:
			return ['fas', 'fa-info-circle', 'toast-icon', 'toast-icon--info'];
	}
});

const visible = ref(props.show);
let timer = null;

const startTimer = () => {
	clearTimeout(timer);
	console.log(props.type)
	timer = setTimeout(() => {
		close();
	}, props.duration);
};

const close = () => {
	visible.value = false;
	emit('close');
};

watch(() => props.show, (newValue) => {
	visible.value = newValue;
	if (newValue) {
		startTimer();
	}
});

onMounted(() => {
	if (props.show) {
		startTimer();
	}
});
</script>

<style scoped>
.toast {
	position: fixed;
	top: 20px;
	left: 50%;
	transform: translateX(-50%);
	padding: 12px 20px;
	border-radius: 6px 12px 12px 6px;
	font-size: 14px;
	color: white;
	background-color: rgba(33, 33, 33, 0.9);
	z-index: 9999;
	box-shadow: 0 2px 12px rgba(0, 0, 0, 0.9);
	min-width: 250px;
	text-align: center;
	font-family: -apple-system,BlinkMacSystemFont,Segoe UI,Helvetica,Arial,sans-serif;
}

.toast-icon {
	margin-right: 10px;
	font-size: 14px;
}

.toast-icon--info {
	color: #2196F3;
}

.toast-icon--warning {
	color: #FF9800;
}

.toast-icon--success {
	color: #4CAF50;
}

.toast--info {
	border-left: 6px solid #2196F3;
}

.toast--warning {
	border-left: 6px solid #FF9800;
}

.toast--success {
	border-left: 6px solid #4CAF50;
}

.toast-enter-active,
.toast-leave-active {
	transition: transform 0.3s ease, opacity 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
	transform: translate(-50%, -100%);
	opacity: 0;
}
</style>