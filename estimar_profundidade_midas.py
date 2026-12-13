import sys, numpy as np, cv2, onnxruntime as ort
img_path, out = sys.argv[1], sys.argv[2]
bgr = cv2.imread(img_path)
h, w = bgr.shape[:2]
s = 1024 / max(h, w)
bgr = cv2.resize(bgr, (round(w*s), round(h*s)), interpolation=cv2.INTER_AREA)
cv2.imwrite(out + "_photo.jpg", bgr, [cv2.IMWRITE_JPEG_QUALITY, 92])
rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB).astype(np.float32) / 255
sess = ort.InferenceSession("model-small.onnx")
inp = sess.get_inputs()[0]; print("input", inp.name, inp.shape)
x = cv2.resize(rgb, (256, 256), interpolation=cv2.INTER_CUBIC)
x = (x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]
x = x.transpose(2, 0, 1)[None].astype(np.float32)
d = sess.run(None, {inp.name: x})[0].squeeze()
d = cv2.resize(d, (bgr.shape[1], bgr.shape[0]), interpolation=cv2.INTER_CUBIC)
# refinamento: filtro bilateral guiado pela foto preserva bordas
d = (d - d.min()) / (d.max() - d.min())
d = cv2.bilateralFilter(d.astype(np.float32), 9, 0.08, 9)
d = (d - d.min()) / (d.max() - d.min())
cv2.imwrite(out + "_depth16.png", (d * 65535).astype(np.uint16))
cv2.imwrite(out + "_depth8.png", (d * 255).astype(np.uint8))
print("ok", d.shape, d.min(), d.max(), d.mean())
