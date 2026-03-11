# 🌍 지도 투영법 탐험기 (Map Projection Explorer)

초등학생 및 중학생 교육용으로 제작된 **지도 투영법 비교 시각화 웹 애플리케이션**입니다. 3D 지구본과 다양한 2D 평면 도법을 실시간으로 비교하며 지도 투영에 따른 면적과 형태의 왜곡 원리를 직관적으로 학습할 수 있습니다.

![Preview](https://raw.githubusercontent.com/username/map-projection/main/preview.png) *(실제 스크린샷 이미지 경로로 교체 필요)*

## ✨ 주요 기능

- **실시간 동기화 (Zoom & Pan & Rotate)**: 왼쪽의 3D 지구본을 회전하거나 확대하면 오른쪽의 2D 평면 지도도 실시간으로 연동되어 동일한 지점을 비춥니다.
- **다양한 투영법 지원**: 메르카토르(Mercator), 몰바이데(Mollweide), 본(Bonne), 정거 원통(Equirectangular), 직교 투영(Orthographic) 등 주요 도법을 선택하고 즉시 변환할 수 있습니다.
- **왜곡 수치 비교**: 특정 국가를 클릭하면 해당 국가의 **[지구본 상의 실제 면적/거리]**와 **[2D 지도상의 왜곡된 면적/거리]**를 양쪽 모서리 패널을 통해 대조해 볼 수 있습니다.
- **도법 교육 정보**: 우측 상단 패널을 통해 현재 선택된 투영법의 개념 설명과 장점, 단점을 한눈에 확인 가능합니다.
- **프리미엄 UI/UX**: Dark Mode 테마와 Glassmorphism 디자인을 적용하여 몰입감 있는 학습 환경을 제공합니다.

## 🛠 기술 스택

- **Frontend**: Vanilla JavaScript (ES6+)
- **Visualization**: [D3.js](https://d3js.org/) (v7)
- **Data**: [TopoJSON](https://github.com/topojson/topojson) (World Atlas 110m)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Deployment**: GitHub Pages, Nginx 등 정적 호스팅 최적화 (`base: './'`)

## 🚀 시작하기

### 로컬 개발 환경
```bash
# 의존성 설치
npm install

# 개발 서버 실행 (localhost:5173)
npm run dev
```

### 배포용 빌드
```bash
# 빌드 수행
npm run build

# 결과물 확인
# dist/ 폴더의 파일들을 웹 서버에 업로드하세요.
```

## 📂 프로젝트 구조
- `index.html`: 메인 레이아웃 및 UI 구조
- `src/main.js`: 앱 진입점 및 상태 관리/이벤트 바인딩
- `src/globe.js`: 3D 지구본 렌더링 로직 (D3 Orthographic)
- `src/map.js`: 2D 지도 렌더링 및 도법 전환 로직
- `src/calc.js`: 구면 기하학 기반 면적 및 거리 계산 엔진
- `src/style.css`: 테마 및 Glassmorphism 스타일링

---
Designed & Developed for educational purposes. 🌍🗺️
