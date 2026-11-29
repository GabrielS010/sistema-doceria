import { useEffect, useState } from 'react';
import type { Doce } from '../types';

export interface ItemCarrinho {
  doce: Doce;
  quantidade: number;
}

export function useCarrinho() {
  const [carrinho, setCarrinho] = useState<ItemCarrinho[]>(() => {
    const salvo = localStorage.getItem('doceria_carrinho');
    return salvo ? JSON.parse(salvo) : [];
  });

  useEffect(() => {
    localStorage.setItem('doceria_carrinho', JSON.stringify(carrinho));
  }, [carrinho]);

  function adicionarAoCarrinho(doce: Doce) {
    setCarrinho((prev) => {
      const existente = prev.find((item) => item.doce.id === doce.id);
      if (existente) {
        if (existente.quantidade >= doce.estoque) return prev;
        return prev.map((item) =>
          item.doce.id === doce.id ? { ...item, quantidade: item.quantidade + 1 } : item,
        );
      }
      return [...prev, { doce, quantidade: 1 }];
    });
  }

  function alterarQtd(doceId: string, delta: number) {
    setCarrinho((prev) =>
      prev
        .map((item) => {
          if (item.doce.id !== doceId) return item;
          const novaQtd = item.quantidade + delta;
          if (novaQtd > item.doce.estoque) return item;
          return { ...item, quantidade: novaQtd };
        })
        .filter((item) => item.quantidade > 0),
    );
  }

  function limparCarrinho() {
    setCarrinho([]);
    localStorage.removeItem('doceria_carrinho');
  }

  const totalItens = carrinho.reduce((acc, i) => acc + i.quantidade, 0);
  const subtotal = carrinho.reduce((acc, i) => acc + Number(i.doce.preco) * i.quantidade, 0);

  return { carrinho, adicionarAoCarrinho, alterarQtd, limparCarrinho, totalItens, subtotal };
}