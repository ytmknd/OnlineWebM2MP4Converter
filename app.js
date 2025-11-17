import { FFmpeg } from './lib/index.js';
import { toBlobURL } from './lib/util/index.js';

let ffmpeg = null;
let selectedFile = null;
let convertedVideoURL = null;

const fileInput = document.getElementById('fileInput');
const fileName = document.getElementById('fileName');
const convertBtn = document.getElementById('convertBtn');
const progressSection = document.getElementById('progressSection');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const resultSection = document.getElementById('resultSection');
const resultVideo = document.getElementById('resultVideo');
const downloadBtn = document.getElementById('downloadBtn');

// FFmpegの初期化
async function loadFFmpeg() {
    if (ffmpeg) return;
    
    ffmpeg = new FFmpeg();
    
    // ログ出力
    ffmpeg.on('log', ({ message }) => {
        console.log(message);
    });
    
    // 進捗状況の更新
    ffmpeg.on('progress', ({ progress, time }) => {
        const percentage = Math.round(progress * 100);
        progressFill.style.width = percentage + '%';
        progressText.textContent = `変換中... ${percentage}%`;
    });

    try {
        progressText.textContent = 'FFmpegを読み込み中...';
        progressSection.style.display = 'block';
        
        const baseURL = './lib/core';
        await ffmpeg.load({
            coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
            wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
        });
        
        progressSection.style.display = 'none';
        console.log('FFmpeg loaded successfully');
    } catch (error) {
        console.error('FFmpeg loading error:', error);
        alert('FFmpegの読み込みに失敗しました。ページを再読み込みしてください。');
        progressSection.style.display = 'none';
    }
}

// ファイル選択時の処理
fileInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        selectedFile = file;
        fileName.textContent = file.name;
        convertBtn.disabled = false;
        resultSection.style.display = 'none';
        
        // 前回の変換結果をクリア
        if (convertedVideoURL) {
            URL.revokeObjectURL(convertedVideoURL);
            convertedVideoURL = null;
        }
    }
});

// 変換処理
convertBtn.addEventListener('click', async () => {
    if (!selectedFile) return;
    
    try {
        // FFmpegの読み込み
        await loadFFmpeg();
        
        // UI更新
        convertBtn.disabled = true;
        progressSection.style.display = 'block';
        progressFill.style.width = '0%';
        progressText.textContent = '変換準備中...';
        resultSection.style.display = 'none';
        
        // ファイルをFFmpegに読み込み
        const fileData = await selectedFile.arrayBuffer();
        await ffmpeg.writeFile('input.webm', new Uint8Array(fileData));
        
        progressText.textContent = '変換中...';
        
        // WebMからMP4への変換（高速化設定）
        // 幅と高さを2で割り切れる値に調整（H.264の要件）
        await ffmpeg.exec([
            '-i', 'input.webm',
            '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2',
            '-c:v', 'libx264',
            '-preset', 'ultrafast',  // 最速プリセット
            '-crf', '28',            // 品質を少し下げて速度向上（デフォルト23→28）
            '-tune', 'fastdecode',   // デコード速度を優先
            '-c:a', 'aac',
            '-b:a', '96k',           // 音声ビットレートを下げて速度向上
            'output.mp4'
        ]);
        
        // 変換結果の取得
        const data = await ffmpeg.readFile('output.mp4');
        const blob = new Blob([data.buffer], { type: 'video/mp4' });
        convertedVideoURL = URL.createObjectURL(blob);
        
        // 結果の表示
        resultVideo.src = convertedVideoURL;
        progressSection.style.display = 'none';
        resultSection.style.display = 'block';
        convertBtn.disabled = false;
        
        // ファイルのクリーンアップ
        await ffmpeg.deleteFile('input.webm');
        await ffmpeg.deleteFile('output.mp4');
        
    } catch (error) {
        console.error('Conversion error:', error);
        alert('変換中にエラーが発生しました: ' + error.message);
        progressSection.style.display = 'none';
        convertBtn.disabled = false;
    }
});

// ダウンロード処理
downloadBtn.addEventListener('click', () => {
    if (!convertedVideoURL) return;
    
    const a = document.createElement('a');
    a.href = convertedVideoURL;
    a.download = selectedFile.name.replace(/\.webm$/i, '.mp4');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
});

// ページ読み込み時にFFmpegを事前読み込み(オプション)
window.addEventListener('load', () => {
    // loadFFmpeg(); // 必要に応じてコメントを外してください
});
