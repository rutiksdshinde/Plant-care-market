// name, crops, photo signs, symptoms, treatment, prevention
const SYMPTOMS = { brown: 'Brown or black spots', rings: 'Spots with ring pattern', yellow: 'Yellowing leaves', white: 'White powder or fuzz', curl: 'Curled or twisted leaves', wilt: 'Wilting or drooping', holes: 'Holes or chewed edges', orange: 'Orange or rust coloured pustules', sticky: 'Sticky leaves or tiny insects', mosaic: 'Patchy light and dark green' };
const D = (name, crops, colors, signs, treat, prevent) => ({ name, crops, colors, signs: signs.split(' '), treat, prevent });
const DISEASES = [
  D('Early blight', 'Tomato Potato', ['brown', 'yellow'], 'brown rings yellow', 'Remove affected leaves. Use a fungicide labelled for early blight on your crop.', 'Rotate crops and water at the soil, not on leaves.'),
  D('Late blight', 'Tomato Potato', ['dark', 'brown'], 'brown white wilt', 'Remove and destroy infected plants quickly. Ask an agriculture officer about a suitable fungicide.', 'Use healthy seed and avoid wet foliage.'),
  D('Powdery mildew', 'Rose Cucumber Chilli Grape Other', ['white'], 'white yellow curl', 'Prune affected parts. Neem oil or a sulphur based spray labelled for the crop may help.', 'Give plants space and morning sun.'),
  D('Leaf rust', 'Wheat Rose Bean Other', ['orange', 'yellow'], 'orange yellow', 'Remove badly affected leaves and use a labelled fungicide.', 'Grow resistant varieties and clear plant debris.'),
  D('Bacterial leaf spot', 'Tomato Chilli Other', ['brown', 'dark', 'yellow'], 'brown yellow', 'Remove infected leaves. A copper based product labelled for the crop may help.', 'Use clean seed and do not work with wet plants.'),
  D('Leaf curl virus', 'Chilli Tomato', ['yellow'], 'curl yellow sticky', 'Infected plants cannot be cured; remove them. Control whiteflies.', 'Use yellow sticky traps and resistant varieties.'),
  D('Mosaic virus', 'Tomato Cucumber Bean Other', ['yellow'], 'mosaic curl', 'Remove infected plants. There is no chemical cure.', 'Disinfect tools and control aphids.'),
  D('Rice blast', 'Rice', ['brown', 'yellow'], 'brown wilt', 'Consult a local officer about a labelled fungicide.', 'Avoid excess nitrogen and use resistant seed.'),
  D('Sap-sucking pests (aphids, mites, whitefly)', 'Tomato Chilli Rose Cucumber Bean Cotton Other', ['yellow'], 'sticky curl yellow', 'Wash off with water, then use neem oil or insecticidal soap.', 'Check leaf undersides every week.'),
  D('Caterpillar or beetle damage', 'Tomato Potato Rice Wheat Cotton Rose Bean Other', ['brown'], 'holes', 'Hand pick pests and use a labelled biological control if needed.', 'Inspect often and remove weeds.'),
  D('Nitrogen deficiency', 'Tomato Potato Rice Wheat Cotton Cucumber Bean Other', ['yellow'], 'yellow', 'Add compost or a balanced fertiliser as per the packet.', 'Test soil and feed regularly.'),
  D('Water stress or root rot', 'Tomato Potato Chilli Rose Cucumber Cotton Other', ['yellow', 'brown'], 'wilt yellow', 'Check soil moisture and roots. Improve drainage or water deeply.', 'Water only when the top soil is dry.'),
];
