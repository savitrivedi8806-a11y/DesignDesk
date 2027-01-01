module.exports = (doc, fields) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  fields.forEach((f) => delete obj[f]);
  return obj;
};
