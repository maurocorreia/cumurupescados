-- Seed: Peixaria — Produtos
-- Execute no SQL Editor do Supabase

insert into produtos (nome, descricao, preco, categoria, disponivel, quantidade, imagem_url) values

('Salmão',
 'Salmão fresco do Atlântico, rico em ômega-3. Ideal para grelhado, assado ou cru em sashimi.',
 89.90, 'Peixes', true, 12,
 'https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=800&q=80'),

('Vermelho',
 'Peixe vermelho fresquinho, carnes firmes e saborosas. Muito apreciado frito ou na brasa com temperos nordestinos.',
 42.00, 'Peixes', true, 8,
 'https://images.unsplash.com/photo-1519984388953-d2406bc725e1?auto=format&fit=crop&w=800&q=80'),

('Pescada',
 'Pescada fresca de carnes brancas e macias. Ótima para fritar, assar ou fazer caldos.',
 28.00, 'Peixes', true, 15,
 'https://images.unsplash.com/photo-1547592166-23ac45744acd?auto=format&fit=crop&w=800&q=80'),

('Filé de Camarão',
 'Camarão limpo e sem casca, pronto para temperar e preparar. Ideal para estrogonofe, moqueca e receitas práticas.',
 110.00, 'Camarão', true, 10,
 'https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=800&q=80'),

('Camarão VG',
 'Camarão tamanho VG (muito grande), fresco e com casca. Perfeito para moqueca, caldeirada ou grelhado.',
 95.00, 'Camarão', true, 14,
 'https://images.unsplash.com/photo-1607013251379-e6eecfffe234?auto=format&fit=crop&w=800&q=80'),

('Camarão Maluco',
 'Camarão temperado na hora com pimenta, alho e limão. Só grelhar e servir — a pedida da casa.',
 130.00, 'Camarão', true, 5,
 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=800&q=80'),

('Lagosta',
 'Lagosta fresca do litoral, carnes firmes e saborosas. O item mais premium da casa.',
 189.00, 'Frutos do Mar', true, 3,
 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=800&q=80'),

('Polvo Inteiro',
 'Polvo fresco do litoral, carnes macias e saborosas. Ótimo cozido, grelhado na brasa ou em salada.',
 78.00, 'Frutos do Mar', true, 6,
 'https://images.unsplash.com/photo-1580822184713-fc5400e7fe10?auto=format&fit=crop&w=800&q=80'),

('Caranguejo',
 'Caranguejo fresco do mangue, carnes macias e saborosas. Apreciado cozido no vapor ou temperado.',
 25.00, 'Mariscos', true, 10,
 'https://images.unsplash.com/photo-1578020190125-f4f7c18bc9cb?auto=format&fit=crop&w=800&q=80'),

('Lambreta',
 'Lambreta fresca, marisco típico do litoral nordestino. Deliciosa no azeite com alho, coentro e pimenta.',
 22.00, 'Mariscos', true, 20,
 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?auto=format&fit=crop&w=800&q=80'),

('Iscas de Pescada Branca',
 'Iscas de pescada branca congeladas, limpas e sem espinha. Só temperar e fritar — crocante e saboroso.',
 34.90, 'Congelados', true, 25,
 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=800&q=80');
