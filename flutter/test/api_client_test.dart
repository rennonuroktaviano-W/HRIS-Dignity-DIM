import 'package:flutter_test/flutter_test.dart';
import 'package:hris_dignity_dim/services/api_client.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';

void main() {
  test('mengirim dan membaca JSON', () async {
    final api = ApiClient(
      baseUrl: 'https://api.test/v1/',
      client: MockClient((request) async {
        expect(request.url.toString(), 'https://api.test/v1/items');
        expect(request.body, '{"name":"A"}');
        return http.Response('{"id":1}', 201);
      }),
    );
    expect(await api.request('POST', '/items', body: {'name': 'A'}), {'id': 1});
  });

  test('melempar ApiException saat status gagal', () {
    final api = ApiClient(
      baseUrl: 'https://api.test',
      client: MockClient((_) async => http.Response('', 500)),
    );
    expect(api.request('GET', '/items'), throwsA(isA<ApiException>()));
  });

  test('menolak permintaan tanpa alamat API', () {
    expect(ApiClient(baseUrl: '').request('GET', '/'), throwsStateError);
  });
}
