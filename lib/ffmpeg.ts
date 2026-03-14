import ffmpeg from 'fluent-ffmpeg';
import ffmpegInstaller from '@ffmpeg-installer/ffmpeg';

// Set path to the binary
ffmpeg.setFfmpegPath(ffmpegInstaller.path);

export default ffmpeg;