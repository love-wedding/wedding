const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec, spawn } = require('child_process');
const os = require('os');

const PORT = 8899;
const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.mp3': 'audio/mpeg',
    '.mp4': 'video/mp4',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
};

// Kiểm tra ffmpeg có sẵn trên hệ thống không
let ffmpegAvailable = false;
exec('ffmpeg -version', (err) => {
    ffmpegAvailable = !err;
    if (ffmpegAvailable) {
        console.log('[Video Engine] FFmpeg đã sẵn sàng hỗ trợ ghép âm thanh & xuất video siêu tốc.');
    } else {
        console.log('[Video Engine] Không tìm thấy FFmpeg, hệ thống sẽ sử dụng WebCodecs thuần trên trình duyệt.');
    }
});

const server = http.createServer((req, res) => {
    // Thêm CORS headers
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Range');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    const urlParts = req.url.split('?');
    const pathname = decodeURIComponent(urlParts[0]);

    // API: Kiểm tra trạng thái máy chủ & FFmpeg
    if (pathname === '/api/status' && req.method === 'GET') {
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, ffmpeg: ffmpegAvailable }));
        return;
    }

    // API: Ghép âm thanh music.mp3 vào video MP4 bằng FFmpeg trong 0.2s
    if (pathname === '/api/merge-audio' && req.method === 'POST') {
        if (!ffmpegAvailable) {
            res.writeHead(500, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'FFmpeg không khả dụng trên server.' }));
            return;
        }

        const tempDir = os.tmpdir();
        const randId = Date.now() + '_' + Math.random().toString(36).substring(2, 8);
        const tempVideoPath = path.join(tempDir, `wedding_in_${randId}.mp4`);
        const tempOutputPath = path.join(tempDir, `wedding_out_${randId}.mp4`);
        const musicPath = path.join(__dirname, 'music.mp3');

        // Đọc dữ liệu video từ request
        const chunks = [];
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
            let buffer = Buffer.concat(chunks);

            // Kiểm tra xem có phải multipart form data không, nếu có thì tách payload mp4
            const contentType = req.headers['content-type'] || '';
            if (contentType.includes('multipart/form-data')) {
                const boundary = contentType.split('boundary=')[1];
                if (boundary) {
                    const delimiter = Buffer.from('--' + boundary);
                    const parts = [];
                    let start = 0;
                    while (true) {
                        const idx = buffer.indexOf(delimiter, start);
                        if (idx === -1) break;
                        if (start > 0) parts.push(buffer.subarray(start, idx));
                        start = idx + delimiter.length;
                    }
                    for (const part of parts) {
                        const headerEnd = part.indexOf(Buffer.from('\r\n\r\n'));
                        if (headerEnd !== -1) {
                            const headerStr = part.subarray(0, headerEnd).toString();
                            if (headerStr.includes('name="video"') || headerStr.includes('filename=')) {
                                let body = part.subarray(headerEnd + 4);
                                if (body.subarray(body.length - 2).toString() === '\r\n') {
                                    body = body.subarray(0, body.length - 2);
                                }
                                buffer = body;
                                break;
                            }
                        }
                    }
                }
            }

            fs.writeFile(tempVideoPath, buffer, (err) => {
                if (err) {
                    res.writeHead(500, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ error: 'Không thể ghi file tạm.' }));
                    return;
                }

                // Chạy lệnh FFmpeg ghép video copy + audio aac siêu tốc (0.2 giây)
                const ffmpegCmd = `ffmpeg -y -i "${tempVideoPath}" -i "${musicPath}" -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart "${tempOutputPath}"`;
                
                exec(ffmpegCmd, (ffErr) => {
                    // Dọn dẹp video tạm đầu vào
                    fs.unlink(tempVideoPath, () => {});

                    if (ffErr) {
                        console.error('Lỗi khi chạy FFmpeg ghép audio:', ffErr);
                        res.writeHead(500, { 'Content-Type': 'application/json' });
                        res.end(JSON.stringify({ error: 'FFmpeg ghép audio thất bại.' }));
                        return;
                    }

                    fs.stat(tempOutputPath, (statErr, stats) => {
                        if (statErr) {
                            res.writeHead(500, { 'Content-Type': 'application/json' });
                            res.end(JSON.stringify({ error: 'Không tìm thấy file kết quả.' }));
                            return;
                        }

                        res.writeHead(200, {
                            'Content-Type': 'video/mp4',
                            'Content-Length': stats.size,
                            'Content-Disposition': 'attachment; filename="Slide_Cuoi_Luxury_1080p.mp4"'
                        });

                        const readStream = fs.createReadStream(tempOutputPath);
                        readStream.pipe(res);
                        readStream.on('close', () => {
                            fs.unlink(tempOutputPath, () => {});
                        });
                    });
                });
            });
        });

        return;
    }

    // Phục vụ file tĩnh thông thường
    let filePath = path.join(__dirname, pathname);
    if (filePath === __dirname || filePath === __dirname + path.sep) {
        filePath = path.join(__dirname, 'index.html');
    }

    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
            res.end('404 Không tìm thấy trang hoặc tệp tin');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        // Support HTTP Range requests for audio streaming
        const range = req.headers.range;
        if (range && stats.size) {
            const parts = range.replace(/bytes=/, "").split("-");
            const start = parseInt(parts[0], 10);
            const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1;
            const chunksize = (end - start) + 1;
            const file = fs.createReadStream(filePath, { start, end });
            res.writeHead(206, {
                'Content-Range': `bytes ${start}-${end}/${stats.size}`,
                'Accept-Ranges': 'bytes',
                'Content-Length': chunksize,
                'Content-Type': contentType,
            });
            file.pipe(res);
        } else {
            res.writeHead(200, {
                'Content-Length': stats.size,
                'Content-Type': contentType,
                'Accept-Ranges': 'bytes'
            });
            fs.createReadStream(filePath).pipe(res);
        }
    });
});

server.listen(PORT, () => {
    console.log(`=======================================================`);
    console.log(` LUXURY WEDDING SLIDE ENGINE - 16:9 WIDESCREEN`);
    console.log(` Máy chủ đang chạy tại: http://localhost:${PORT}/`);
    console.log(`=======================================================`);
});
