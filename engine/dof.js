// Shallow depth-of-field ("blurry background") for the Roblox-storytime look.
// Usage in a scene:  import { makeDOF } from '/engine/dof.js';
//   const dof = makeDOF(renderer, scene, camera, W, H);
//   ...in renderAt:  dof.render(focusDistance /* world units from camera to subject */, strength /* 0..1, ~0.6 */);
// Replaces renderer.render(scene, camera). strength 0 = no blur (wide shots), ~0.5-0.8 = close-ups.
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
export function makeDOF(renderer, scene, camera, W, H) {
  const composer = new EffectComposer(renderer);
  composer.setSize(W, H);
  composer.addPass(new RenderPass(scene, camera));
  const bokeh = new BokehPass(scene, camera, { focus: 10, aperture: 0.002, maxblur: 0.012 });
  composer.addPass(bokeh);
  composer.addPass(new OutputPass());
  return {
    composer, bokeh,
    render(focus, strength = 0.6) {
      if (strength <= 0.001) { renderer.render(scene, camera); return; }
      bokeh.uniforms.focus.value = focus;
      bokeh.uniforms.aperture.value = 0.0006 + 0.006 * strength;
      bokeh.uniforms.maxblur.value = 0.004 + 0.014 * strength;
      composer.render();
    }
  };
}
