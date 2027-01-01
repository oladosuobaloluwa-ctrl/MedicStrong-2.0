import { resolvePublicUrl } from '../utils/api.ts';
import muscularAnteriorImg from '../assets/images/atlas_muscular_anterior_1798669559690.jpg';
import muscularPosteriorImg from '../assets/images/atlas_muscular_posterior_1798669560662.jpg';
import skeletalAnteriorImg from '../assets/images/atlas_skeletal_anterior_1798669560090.jpg';
import skeletalPosteriorImg from '../assets/images/atlas_skeletal_posterior_1798669560600.jpg';
import nervousAnteriorImg from '../assets/images/atlas_nervous_anterior_front_1798675679092.jpg';
import nervousPosteriorImg from '../assets/images/atlas_nervous_posterior_clean_1798674212599.jpg';
import cardiovascularAnteriorImg from '../assets/images/atlas_cardiovascular_system_1798669560888.jpg';
import cardiovascularPosteriorImg from '../assets/images/atlas_cardio_posterior_clean_1798674212562.jpg';

export type AtlasPlateKey =
  | 'muscular_anterior'
  | 'muscular_posterior'
  | 'skeletal_anterior'
  | 'skeletal_posterior'
  | 'nervous_anterior'
  | 'nervous_posterior'
  | 'cardiovascular_anterior'
  | 'cardiovascular_posterior'
  | 'heart_coronary'
  | 'brachial_plexus'
  | 'circle_of_willis'
  | 'femoral_triangle'
  | 'lungs_thorax';

export interface AtlasPlateMeta {
  key: AtlasPlateKey;
  title: string;
  subtitle: string;
  src: string;
  aspectRatio: '3/4' | '4/3';
}

export const ATLAS_PLATES: Record<AtlasPlateKey, AtlasPlateMeta> = {
  muscular_anterior: {
    key: 'muscular_anterior',
    title: 'Muscular System — Anterior View',
    subtitle: 'Superficial & Deep Striated Musculature, Aponeuroses & Tendons',
    src: muscularAnteriorImg,
    aspectRatio: '3/4'
  },
  muscular_posterior: {
    key: 'muscular_posterior',
    title: 'Muscular System — Posterior View',
    subtitle: 'Dorsal Spine, Rotator Cuff, Gluteal Compartment & Posterior Chain',
    src: muscularPosteriorImg,
    aspectRatio: '3/4'
  },
  skeletal_anterior: {
    key: 'skeletal_anterior',
    title: 'Skeletal System — Anterior View',
    subtitle: 'Axial & Appendicular Osteology in Anatomical Position',
    src: skeletalAnteriorImg,
    aspectRatio: '3/4'
  },
  skeletal_posterior: {
    key: 'skeletal_posterior',
    title: 'Skeletal System — Posterior View',
    subtitle: 'Vertebral Column, Scapular Landmarks & Pelvic Ring',
    src: skeletalPosteriorImg,
    aspectRatio: '3/4'
  },
  nervous_anterior: {
    key: 'nervous_anterior',
    title: 'Nervous System — Anterior View',
    subtitle: 'Brain, Spinal Cord, Brachial & Lumbosacral Plexuses',
    src: nervousAnteriorImg,
    aspectRatio: '3/4'
  },
  nervous_posterior: {
    key: 'nervous_posterior',
    title: 'Nervous System — Posterior View',
    subtitle: 'Cerebellum, Spinal Roots, Sciatic & Posterior Peripheral Tracts',
    src: nervousPosteriorImg,
    aspectRatio: '3/4'
  },
  cardiovascular_anterior: {
    key: 'cardiovascular_anterior',
    title: 'Cardiovascular System — Anterior View',
    subtitle: 'Heart, Aortic Arch, Systemic Arteries & Venous Return',
    src: cardiovascularAnteriorImg,
    aspectRatio: '3/4'
  },
  cardiovascular_posterior: {
    key: 'cardiovascular_posterior',
    title: 'Cardiovascular System — Posterior View',
    subtitle: 'Posterior Heart, Descending Aorta, Venae Cavae & Deep Limb Vessels',
    src: cardiovascularPosteriorImg,
    aspectRatio: '3/4'
  },
  heart_coronary: {
    key: 'heart_coronary',
    title: 'Heart & Coronary Vasculature (Regional Plate)',
    subtitle: 'Anterior Myocardium, Great Vessels & Coronary Sulci',
    src: resolvePublicUrl('/atlas/heart_coronary.jpg'),
    aspectRatio: '4/3'
  },
  brachial_plexus: {
    key: 'brachial_plexus',
    title: 'Axilla & Brachial Plexus (Regional Plate)',
    subtitle: 'C5–T1 Roots, Subclavian Vessels, Clavicle & Scalenes',
    src: resolvePublicUrl('/atlas/brachial_plexus.jpg'),
    aspectRatio: '4/3'
  },
  circle_of_willis: {
    key: 'circle_of_willis',
    title: 'Base of Brain & Circle of Willis (Regional Plate)',
    subtitle: 'Ventral Cerebral Gyri, Optic Chiasm & Arterial Polygon',
    src: resolvePublicUrl('/atlas/circle_of_willis.jpg'),
    aspectRatio: '4/3'
  },
  femoral_triangle: {
    key: 'femoral_triangle',
    title: 'Femoral Triangle Dissection (Regional Plate)',
    subtitle: 'Inguinal Ligament, NAVEL Orientation & Inguinal Nodes',
    src: resolvePublicUrl('/atlas/femoral_triangle.jpg'),
    aspectRatio: '4/3'
  },
  lungs_thorax: {
    key: 'lungs_thorax',
    title: 'Thorax, Tracheobronchial Tree & Diaphragm',
    subtitle: 'Pulmonary Lobes, Bronchial Cutaway, Hilum & Diaphragm',
    src: resolvePublicUrl('/atlas/lungs_thorax.jpg'),
    aspectRatio: '4/3'
  }
};
