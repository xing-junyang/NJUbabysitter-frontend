import {reactive} from "vue";

const toast_ref = reactive({
    toastMessage: '',
    toastType: '',
    toastVisible: false,
})

export const toast = {
    async showToast(message, type){
        if (toast_ref.toastVisible) {
            toast_ref.toastVisible = false;
            await new Promise(resolve => setTimeout(resolve, 300));
        }
        toast_ref.toastType = type;
        toast_ref.toastMessage = message;
        toast_ref.toastVisible = true;
    },
    getToast() {
        return toast_ref
    }
}

