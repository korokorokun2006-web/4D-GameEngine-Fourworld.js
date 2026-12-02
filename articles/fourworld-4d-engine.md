---
title: "依存ゼロ・WebGL＆JSだけで純粋な4Dゲームエンジン「Fourworld.js」を自作した話"
emoji: "🧊"
type: "tech"
topics: ["webgl", "javascript", "gamedev", "個人開発", "math"]
published: true
---

## はじめに
2D、3Dエンジンの開発を経て、合計3年をかけて外部ライブラリを一切使わない依存ゼロのピュアJavaScript＋WebGLによる4次元空間（X, Y, Z, W）ゲームエンジン「**Fourworld.js**」を完成させました。ブラウザ上で動作する4Dスペースシューティング「HYPERION-4D」のライブデモやGitHubリポジトリが公開されています。
[ ライブデモ ](https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/) 

Source code (MIT): https://github.com/korokorokun2006-web/4D-GameEngine-Fourworld.js/

## 特徴と技術構成
視覚トリックではなく、すべての要素を4次元空間上で直接計算しています。

1. **6平面の4D回転演算（SO(4)）**：6つの直交する回転平面と、球面線形補間が可能なSO(4)二重四元数（`Rotor4D`）をゼロから実装。
2. **Zero-GC リアルタイム超平面スライサー**：4D立体をリアルタイムに切断して3D断面を生成。TypedArrayを用いたZero-GC設計を徹底。
3. **10種類の4D多胞体ジェネレーター**：正5胞体、正8胞体（超立方体）、正16胞体、正24胞体、正600胞体、3次元球面、クリフォードトーラスなど10種類および次元変形（`MorphPolytope4D`）を搭載。
4. **空間知覚システム**：W座標の差分に応じた「スペクトルWシェーディング」、半透明のホログラム投影「W-Ghost」、ソナー波による「W-Sonar & W-Echo」、W軸のズレで音のこもりを表現する「4D 空間オーディオ」を実装。
5. **4D 剛体物理エンジン ＆ レイキャスト**：超球や4D OBB、4D重力井戸、4Dレイキャストをサポート。

最小構成コードや詳細なAPIについてはGitHubのREADMEをご確認ください。次は「純粋な5Dゲームエンジン」の開発に挑みます。
