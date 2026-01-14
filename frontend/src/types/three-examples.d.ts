declare module 'three/examples/jsm/loaders/GLTFLoader.js' {
  import type { Loader } from 'three';
  import type { Object3D } from 'three';

  export class GLTFLoader extends Loader {
    load(
      url: string,
      onLoad: (gltf: { scene: Object3D }) => void,
      onProgress?: (event: ProgressEvent) => void,
      onError?: (event: unknown) => void
    ): void;
  }
}
