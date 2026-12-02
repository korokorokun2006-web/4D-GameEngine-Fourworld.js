--------------------------------------------------------------------------------
title: "依存ゼロ・WebGL＆JSだけで純粋な4Dゲームエンジン「Fourworld.js」を自作した話"
emoji: "🧊"
type: "tech"
topics: ["webgl", "javascript", "gamedev", "個人開発", "math"]
published: true


はじめに

2Dゲームエンジンの自作に1年、3Dゲームエンジンの自作に1年、そしてこの「純粋な4Dゲームエンジン」の開発に1年、合計3年かけてついに Fourworld.js を完成させました。
外部ライブラリ（Three.js や数学ライブラリなど）を一切使わない Zero-Dependency（依存ゼロ） のピュア JavaScript ＋ ネイティブ WebGL 1.0/2.0 で動作する、純粋な4次元空間（X, Y, Z, W）ゲームエンジンです。
:::message
ブラウザで今すぐ遊べます（インストール不要）
Fourworld.js 上で構築した4Dスペースシューティングゲーム「HYPERION-4D」のライブデモを公開しています。

👉 Live Demo をプレイする:https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/

👉 GitHub リポジトリ (MIT License):https://github.com/korokorokun2006-web/4D-GameEngine-Fourworld.js

プレイ動画

https://youtu.be/xWTLS6cz6TA

3D空間だけでは絶対に回避できない敵の弾幕を、第4の軸（W軸）へ移動することですり抜けるという、4次元ならではのゲーム体験を実現しています。

Fourworld.js の特徴と技術構成

シェーダーの視覚トリックで「4Dっぽく見せている」のではなく、メッシュデータ・回転演算・物理衝突判定・空間オーディオのすべてを 4次元空間（X, Y, Z, W）上で直接計算 しています。

1. 6平面の4D回転演算（SO(4)）

3次元空間の回転は3つの平面（XY, XZ, YZ）ですが、4次元空間には 6つの直交する回転平面（XY, XZ, YZ, XW, YW, ZW） が存在します。
Fourworld.js では、これら6平面のオイラー角（Euler4D）に加え、ジンバルロックを防ぎ球面線形補間（slerp）が可能な SO(4) 二重四元数（Rotor4D：\(v' = q_L v q_R^{-1}\)） をゼロから実装しています。

2. Zero-GC リアルタイム超平面スライサー（Slicer）

4次元空間の立体（多胞体）を画面に描画するために、カメラの向きに合わせた3次元超平面でリアルタイムに切断し、3D断面メッシュを生成しています（slice モード）。また、W軸の焦点距離を用いた4D透視投影（perspective4D モード）への切り替えにも対応しています。
JavaScript で毎フレーム大量の頂点や断面を生成するとガベージコレクション（GC）によるカクつきが発生するため、事前確保した TypedArray（Float32Array / Uint8Array / Int32Array）と動的 VBO 拡張による Zero-GC 設計 を徹底しました。

3. 正600胞体まで含む10種類の4D多胞体ジェネレーター

すべての4D立体は、外向きの4次元単位法線（normals4D）を持つ四面体セル（Tetrahedral cells）の集合として管理されています。
• 正5胞体（Pentachoron / 5-cell）
• 正8胞体・超立方体（Tesseract / 8-cell）
• 正16胞体（Hexadecachoron / 16-cell）
• 正24胞体（Icositetrachoron / 24-cell）
• 正600胞体（Hexecontachoron / 600-cell）：120頂点・600個の正四面体で構成
• 3次元球面（Hypersphere / S³）
• クリフォードトーラス（Clifford Torus / S¹ × S¹）
• デュオシリンダー（Duocylinder / D² × D²）
• スフェリンダー（Spherinder / S² × I）
• ハイパープリズム（Hyperprism）：任意の3DメッシュをW軸方向へ押し出し
さらに、異なる4D多胞体同士をリアルタイムに次元変形させる MorphPolytope4D も搭載しています。

4. 人間が4D空間を直感的に把握するための視覚・聴覚システム

4次元空間でプレイヤーが迷子にならないよう、空間知覚を助ける独自システムを複数組み込みました。
• スペクトルWシェーディング：カメラのW座標との差分（Δ W）に応じて、手前（-Δ W）は寒色（青）、同位相は緑、奥（+Δ W）は暖色（赤）へとグラデーション変化させます。
• W-Ghost ホログラム：現在の3D断面の少し手前や奥（ghostRange 内）にある物体を半透明のホログラムとして投影し、別のW座標から迫ってくる敵や障害物を察知できるようにしています。
• W-Sonar ＆ W-Echo：4次元の超球面ソナー波を放って断面外の物体をスキャンライン表示する WSonar4D と、W軸移動の軌跡を残像として表示する WEchoTrail を実装しました。
• 4D 空間オーディオ（Audio4D）：Web Audio API を使い、4次元ユークリッド距離（\(d_{4D}\)）による音量減衰だけでなく、W軸のズレ（\(\vert{}\Delta W\vert{}\)）に応じたローパスフィルタのカットオフ周波数変化によって「別次元にある音のこもり具合」まで表現しています。

5. 4D 剛体物理エンジン ＆ レイキャスト（Physics4D）

60Hz固定ステップの物理演算エンジンを内蔵しており、以下の衝突判定・物理挙動をサポートしています。
• 超球（Hypersphere）
• 4D 軸並行境界ボックス（4D AABB）
• 回転に対応した 4D 有向境界ボックス（4D OBB ＋ 4D 分離軸定理 SAT）
• 4D 重力井戸（GravityWell4D：引力・斥力・W軸ワープ）および 4D レイキャスト（raycast4D）

クイックスタート（最小構成コード）

fourworld.js をダウンロードして <script type="module"> で読み込むだけで、以下のように4Dシーンを構築できます。
import { FW } from './fourworld.js';
詳細な実装コードやAPIリファレンスについては、GitHub の README をご確認ください。

今後の展望：次は「純粋な5Dゲームエンジン」へ

2D（1年）→ 3D（1年）→ 4D（1年）とステップアップしてきましたが、次はいよいよ空間的な 「純粋な5Dゲームエンジン」 の開発に挑みます。
5次元空間（X, Y, Z, W, V）になると回転平面は10個に増え、5D→4D→3Dという2段階の超平面スライスや新たな空間知覚の仕組みが必要になります。
Fourworld.js のソースコードは MIT ライセンスで GitHub に公開しています。ぜひブラウザデモを遊んでみて、感想や GitHub での Star をいただけると励みになります！

• Live Demo: https://korokorokun2006-web.github.io/4D-GameEngine-Fourworld.js/

• GitHub: https://github.com/korokorokun2006-web/4D-GameEngine-Fourworld.js
