function errorHandler(err, req, res, next) {
  console.error(err);

  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({ message: 'A record with that value already exists.' });
  }
  if (err.code === 'ER_NO_REFERENCED_ROW_2' || err.code === 'ER_NO_REFERENCED_ROW') {
    return res.status(400).json({ message: 'Referenced record does not exist (check driver/vehicle/route ID).' });
  }
  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return res.status(409).json({ message: 'This record cannot be deleted because it is still referenced elsewhere.' });
  }

  res.status(err.status || 500).json({ message: err.message || 'Something went wrong on the server.' });
}

module.exports = errorHandler;
