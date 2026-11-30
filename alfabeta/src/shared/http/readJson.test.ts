import { readJson } from './readJson';
const response = (body: string, status = 200) =>
  ({ status, ok: status >= 200 && status < 300, text: async () => body }) as Response;
test.each(['', '  ', '{"status":', '<html>private upstream details</html>'])(
  'invalid or empty payload is actionable and never a success: %s',
  async (body) => {
    await expect(readJson(response(body))).rejects.toMatchObject({
      status: 502,
      message: expect.stringContaining('Nenhuma gravação ou envio foi confirmado'),
    });
  },
);
test('gateway errors and quota are explained without leaking raw provider details', async () => {
  await expect(readJson(response('<html>secret</html>', 503))).rejects.toThrow(
    'temporariamente indisponível',
  );
  await expect(readJson(response('', 429))).rejects.toThrow('Aguarde');
  expect(await readJson(response('null'))).toBeNull();
  expect(await readJson(response('{"saved":true}'))).toEqual({ saved: true });
  await expect(readJson(response('', 204))).rejects.toThrow();
  expect(await readJson(response('', 204), true)).toBeNull();
});
