import { defineConfig } from 'vite';

export default defineConfig({
    base: './', // GitHub Pages 등 서브 디렉토리 배포를 위해 상대 경로 사용
    build: {
        outDir: 'dist',
    }
});
