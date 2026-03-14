import { useState, useRef, useCallback, useEffect } from 'react';

export type FacingMode = 'user' | 'environment';

export interface CameraState {
  stream: MediaStream | null;
  ready: boolean;
  facing: FacingMode;
  mirrored: boolean;
  error: string | null;
}

export function useCamera() {
  const [state, setState] = useState<CameraState>({
    stream: null,
    ready: false,
    facing: 'user',
    mirrored: true,
    error: null,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const facingRef = useRef<FacingMode>('user');
  const mirroredRef = useRef(true);

  const stop = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setState(s => ({ ...s, stream: null, ready: false }));
  }, []);

  const start = useCallback(async (facing: FacingMode = facingRef.current) => {
    stop();
    try {
      const constraints: MediaStreamConstraints = {
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      };
      const s = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = s;
      facingRef.current = facing;

      // Create hidden video element for capture
      if (!videoRef.current) {
        const v = document.createElement('video');
        v.playsInline = true;
        v.muted = true;
        v.style.cssText = 'position:fixed;top:-9999px;left:-9999px;width:1px;height:1px;';
        document.body.appendChild(v);
        videoRef.current = v;
      }

      videoRef.current.srcObject = s;
      await videoRef.current.play();

      setState({ stream: s, ready: true, facing, mirrored: mirroredRef.current, error: null });
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Camera error';
      setState(s => ({ ...s, error: msg, ready: false }));
    }
  }, [stop]);

  const flip = useCallback(() => {
    const next: FacingMode = facingRef.current === 'user' ? 'environment' : 'user';
    start(next);
  }, [start]);

  const toggleMirror = useCallback(() => {
    mirroredRef.current = !mirroredRef.current;
    setState(s => ({ ...s, mirrored: !s.mirrored }));
  }, []);

  const capture = useCallback((): string | null => {
    const v = videoRef.current;
    if (!v || v.readyState < 2 || !v.videoWidth) return null;

    const canvas = document.createElement('canvas');
    const W = v.videoWidth;
    const H = v.videoHeight;
    canvas.width = W;
    canvas.height = H;

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (mirroredRef.current && facingRef.current === 'user') {
      ctx.translate(W, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(v, 0, 0, W, H);
    return canvas.toDataURL('image/jpeg', 0.92);
  }, []);

  useEffect(() => {
    return () => {
      stop();
      if (videoRef.current) {
        videoRef.current.remove();
        videoRef.current = null;
      }
    };
  }, [stop]);

  return { ...state, start, stop, flip, toggleMirror, capture, videoRef };
}
