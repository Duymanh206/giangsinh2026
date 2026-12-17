import React, { useEffect, useRef } from 'react';
import CONFIG from '../config';
import { ChristmasSceneController } from '../scene/ChristmasScene';

export default function ChristmasCanvas({
  isPaused,
  onSelectPhoto,
  onOpenLetter,
  onBubblePosition,
  onUserInteract,
  sceneApiRef,
}) {
  const containerRef = useRef(null);
  const controllerRef = useRef(null);
  const callbacksRef = useRef({
    onSelectPhoto,
    onOpenLetter,
    onBubblePosition,
    onUserInteract,
  });

  useEffect(() => {
    callbacksRef.current = {
      onSelectPhoto,
      onOpenLetter,
      onBubblePosition,
      onUserInteract,
    };
  }, [onSelectPhoto, onOpenLetter, onBubblePosition, onUserInteract]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = new ChristmasSceneController(container, {
      images: CONFIG.images,
      holdHandsImage: CONFIG.holdHands?.image,
      santaSleigh: CONFIG.santaSleigh,
      onSelectPhoto: (index) => callbacksRef.current.onSelectPhoto(index),
      onOpenLetter: () => callbacksRef.current.onOpenLetter(),
      onBubblePosition: (pos) => callbacksRef.current.onBubblePosition(pos),
      onUserInteract: () => callbacksRef.current.onUserInteract?.(),
    });

    controllerRef.current = controller;
    if (sceneApiRef) {
      sceneApiRef.current = controller;
    }

    return () => {
      controller.dispose();
      controllerRef.current = null;
      if (sceneApiRef) {
        sceneApiRef.current = null;
      }
    };
  }, [sceneApiRef]);

  useEffect(() => {
    if (controllerRef.current) {
      controllerRef.current.setPaused(isPaused);
    }
  }, [isPaused]);

  return <div ref={containerRef} className="scene-canvas-host" />;
}
