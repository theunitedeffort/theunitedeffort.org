const GTRANSLATE_BASE = 'https://cdn.gtranslate.net/widgets/latest/';

exports.handler = async function(event) {
  let rewrite = null;
  const endpoint = event.queryStringParameters.q
  if (endpoint.startsWith(GTRANSLATE_BASE)) {
    rewrite = function(content) {
      return content.replace(/(function load_tlib\(callback\)\{)/, `$1callback = typeof callback === 'function' && callback;`);
    };
  } else {
    return {
      statusCode: 403,
      body: 'Forbidden: Invalid parameter'
    }
  }
  console.log(`Getting response for ${endpoint}`);
  const resp = await fetch(endpoint);
  let content = await resp.text();
  content = rewrite(content);

  return {
    statusCode: resp.status,
    body: content,
    headers: {
      "Content-type": resp.headers.get('Content-type'),
    }
  };
}