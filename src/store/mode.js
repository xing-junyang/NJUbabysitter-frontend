import {reactive} from "vue";

const _mode = reactive({
    type: 'RAG',
})

export const mode = {
    setMode(type) {
        _mode.type = type;
    },
    getMode() {
        return _mode.type;
    },
    getModeRef() {
        return _mode;
    },
}