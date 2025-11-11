import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
    plugins: [react()],
    base: process.env.NODE_ENV === 'production' ? '/api-tg/' : '/',
    server: {
        allowedHosts: [
            'impolitely-thorough-racer.cloudpub.ru',
            'localhost',
            '.localhost'
        ]
    }
})

