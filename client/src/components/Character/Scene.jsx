import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import setCharacter from "./utils/character";
import setLighting from "./utils/lighting";
import gsap from "gsap";
import { setCharTimeline } from "../utils/GsapScroll";
import {
  handleMouseMove,
  handleTouchEnd,
  handleHeadRotation,
  handleTouchMove,
} from "./utils/mouseUtils";
import setAnimations from "./utils/animationUtils";
import { findHeadBone, updateGirlFromOriginal, snapGirlToOriginal } from "./utils/poseGirl";

const Scene = ({ loading, fallback }) => {
  const [status, setStatus] = useState("loading");
  const canvasDiv = useRef(null);
  const hoverDivRef = useRef(null);
  const sceneRef = useRef(new THREE.Scene());

  useEffect(() => {
    if (!canvasDiv.current) return;

    let cancelled = false;
    const rect = canvasDiv.current.getBoundingClientRect();
    const width = Math.max(rect.width, 1);
    const height = Math.max(rect.height, 1);
    const aspect = width / height;
    const scene = sceneRef.current;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: window.devicePixelRatio < 2,
        powerPreference: "high-performance",
      });
    } catch (err) {
      setStatus("failed");
      console.error("WebGL failed to start", err);
      return;
    }
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1;
    canvasDiv.current.appendChild(renderer.domElement);

    const camera = new THREE.PerspectiveCamera(14.5, aspect, 0.1, 1000);
    camera.position.set(0, 13.1, 24.7);
    camera.zoom = 1.1;
    camera.updateProjectionMatrix();

    let headBone = null;
    let screenLight = null;
    let mixer;
    let loadedCharacter = null;
    let vrm = null;
    let blinkTime = 0;
    const clock = new THREE.Clock();
    const light = setLighting(scene);
    const { loadCharacter } = setCharacter(renderer, scene, camera);

    const media = gsap.matchMedia();
    loadCharacter()
      .then((gltf) => {
        if (cancelled || !gltf) return;
        const animations = setAnimations(gltf);
        if (hoverDivRef.current) animations.hover(gltf, hoverDivRef.current);
        mixer = animations.mixer;
        loadedCharacter = gltf.scene;
        vrm = gltf.userData?.vrm || null;
        scene.add(loadedCharacter);
        headBone = findHeadBone(loadedCharacter, vrm);
        screenLight = loadedCharacter.getObjectByName("screenlight") || null;
        light.turnOnLights();
        animations.startIntro();
        media.add({ desktop: "(min-width: 1025px)", all: "all" }, () => {
          setCharTimeline(loadedCharacter, camera);
        });
        setStatus("ready");
      })
      .catch((err) => {
        if (!cancelled) setStatus("failed");
        console.error(err);
      });

    const fitRenderer = () => {
      if (!canvasDiv.current) return;
      const box = canvasDiv.current.getBoundingClientRect();
      const nextW = Math.max(box.width, 1);
      const nextH = Math.max(box.height, 1);
      renderer.setSize(nextW, nextH);
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
    };

    const resizeObserver = new ResizeObserver(() => fitRenderer());
    resizeObserver.observe(canvasDiv.current);

    let mouse = { x: 0, y: 0 };
    let interpolation = { x: 0.1, y: 0.2 };
    const onMouseMove = (event) => {
      handleMouseMove(event, (x, y) => {
        mouse = { x, y };
      });
    };

    const onTouchMove = (event) => {
      handleTouchMove(event, (x, y) => {
        mouse = { x, y };
      });
    };
    const onTouchEnd = () => {
      handleTouchEnd((x, y, interpolationX, interpolationY) => {
        mouse = { x, y };
        interpolation = { x: interpolationX, y: interpolationY };
      });
    };

    document.addEventListener("mousemove", onMouseMove);
    const landingDiv = document.getElementById("landingDiv");
    landingDiv?.addEventListener("touchmove", onTouchMove);
    landingDiv?.addEventListener("touchend", onTouchEnd);

    let frame = 0;
    const animate = () => {
      frame = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      if (mixer) mixer.update(delta);
      if (vrm) {
        blinkTime += delta;
        const blink = blinkTime % 4.2 < 0.12 ? 1 : 0;
        vrm.expressionManager?.setValue("blink", blink);
        snapGirlToOriginal(
          loadedCharacter?.userData?.girl,
          vrm,
          loadedCharacter?.userData?.originalSkeleton
        );
        updateGirlFromOriginal(
          vrm,
          loadedCharacter?.userData?.originalSkeleton,
          camera.position.z
        );
      }
      if (headBone) {
        handleHeadRotation(
          headBone,
          mouse.x,
          mouse.y,
          interpolation.x,
          interpolation.y,
          THREE.MathUtils.lerp
        );
        light.setPointLight(screenLight);
      }
      if (vrm) {
        vrm.humanoid.update();
        if (window.scrollY < 200) {
          vrm.lookAt?.update(delta);
        }
        vrm.expressionManager?.update();
        vrm.nodeConstraintManager?.update();
        vrm.materials?.forEach((material) => material.update?.(delta));
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      media.revert();
      resizeObserver.disconnect();
      document.removeEventListener("mousemove", onMouseMove);
      landingDiv?.removeEventListener("touchmove", onTouchMove);
      landingDiv?.removeEventListener("touchend", onTouchEnd);
      scene.clear();
      renderer.dispose();
      if (canvasDiv.current?.contains(renderer.domElement)) {
        canvasDiv.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <>
      {status === "loading" && loading}
      {status === "failed" && fallback}
      <div className="character-shift is-mirrored" ref={canvasDiv} hidden={status === "failed"}>
        <div className="character-rim" />
        <div className="character-hover" ref={hoverDivRef} />
      </div>
    </>
  );
};

export default Scene;
