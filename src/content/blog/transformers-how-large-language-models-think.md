---
title: "Transformers: How Large Language Models Think"
description: "What the Transformer's attention actually computes: the three places attention is used, scaled dot-product attention, why the softmax input is divided by √dk, and what queries, keys and values are."
date: 2023-11-27
category: "AI Systems"
topics: ["transformers", "attention", "large-language-models", "data-science"]
---

![](/images/transformers/cover.jpg)

Encountering the renowned paper "Attention is All You Need" is highly likely while studying large language models. This paper serves as a catalyst for many, sparking an interest in understanding transformers and their architectural intricacies. However, while many embark on the journey of learning about transformers, only a handful delve deeply into the mathematical foundations and the underlying processes of the architecture.

Critical questions arise: _What_ is the precise function of the Transformer? _Why_ does its Attention mechanism execute the specific computations it does? _What_ motivates the utilization of concepts like Query, Key, and Value, and _why_ is there a reliance on matrix multiplications?

Although there exists a vague and intuitive notion that the Transformer "captures the relationship between each word with each other word," but _what_ exactly does that mean? _What_ precisely does this concept entail, and _how_ does it empower the Transformer's Attention to understand the subtleties in each word within a sequence? These inquiries prompt a more thorough exploration into the mechanics of the transformer architecture and the mathematical principles governing its cognitive processes.

![The Transformer architecture](/images/transformers/architecture.png)

_Image taken from [Attention is all you need](https://arxiv.org/pdf/1706.03762.pdf)._

## Attention Layer

There is a lot to talk but let's focus on the first word "attention" for now.
The key structural difference between attention layers and feedforward layers is that whereas a feedforward layer processes each row of a matrix independently, an attention layer performs operations 'across' the rows of the matrix. We use it at three different places:

I. **Self-attention in the Encoder:** The input sequence undergoes processing through Input Embedding and Position Encoding, generating encoded representations for each word, encapsulating both meaning and position information. These representations are then inputted into the Query, Key, and Value parameters of the Self-Attention mechanism in the initial Encoder. This step results in updated encoded representations for each word, now incorporating attention scores. As this process iterates through the entire stack of Encoders, each Self-Attention module contributes its attention scores to enhance the representation of each word.

II. **Self-attention in the Decoder:** In the Decoder stack, the target sequence undergoes processing through Output Embedding and Position Encoding. This step generates an encoded representation for each word in the target sequence, encompassing both meaning and position information. Subsequently, this representation is input to the Query, Key, and Value parameters in the Self-Attention mechanism of the initial Decoder. The outcome is an updated encoded representation for each word in the target sequence, now incorporating attention scores for improved contextual information.

III. **Encoder-Decoder attention in the Decoder:** The target sequence attends to the input sequence. The Encoder-Decoder Attention obtains a representation by incorporating both the target sequence (from Decoder Self-Attention) and the input sequence (from the Encoder stack). This results in a representation featuring attention scores for each word in the target sequence, effectively capturing the impact of attention scores from the input sequence.

Within the Transformer architecture, the Attention module conducts multiple parallel computations, referred to as Attention Heads. The module divides its Query, Key, and Value parameters into N parts, processing each split autonomously through distinct Heads. Subsequently, the results of these analogous Attention calculations are amalgamated to generate a conclusive Attention score.

## Scaled Dot-Product Attention

Let's take a look at the Scaled Dot-Product Attention mechanism. This function is used in all of the attention layers in the Transformer. For now, we will break down the math behind this operation, just to get a sense of which numbers are going where.

![Attention(Q, K, V) = softmax(QKᵀ / √dk) V](/images/transformers/attention-formula.png)

Scaled Dot-Product Attention is nearly identical to the Dot-Product Attention mentioned earlier from [Luong, et al. (2015)](https://arxiv.org/pdf/1508.04025.pdf). The only difference is that the input to the softmax is scaled by a factor of 1/√dk. But _why_ is it so?

> A rescaled simple dot product is used, where increased dimensions result in more terms in the dot product sum. Consequently, the variance of the logits increases, as larger magnitude vectors yield much higher logits. As a result, the post-softmax distribution exhibits lower entropy under the assumption that logits are independent and identically distributed (IID). Ultimately, these high-magnitude vectors lead the softmax function to peak, assigning minimal weight to all other elements. To mitigate the impact of large magnitude vectors, we divide by the square root (√dk).

![softmax(QKᵀ/√dk) expanded row by row: each query is dotted with every key, giving the score matrix s](/images/transformers/scaling.png)

The rows of Q are referred to as "queries," those of K "keys," and finally those of V "values." Just think of these as labels for now; we can examine their interpretations later. Here, Q ∈ ℝ<sup>m×dk</sup>, K ∈ ℝ<sup>n×dk</sup> and V ∈ ℝ<sup>n×dv</sup>. Note that for the algebra to work out, the number of keys and values n must be equal, but the number of queries m can vary. Likewise, the dimensionality of the keys and queries must match, but that of the values can vary.

![Query, key and value matrices](/images/transformers/qkv-visual.png)
_A Visualization taken from [Transformers Explained Visually](https://towardsdatascience.com/transformers-explained-visually-part-3-multi-head-attention-deep-dive-1c1ff1024853)._

An _attention head_ is a function h : ℝ<sup>n×d</sup> → ℝ<sup>n×d</sup> of the form

![h(X) = (softmax*(X W_QK Xᵀ) ⊗ W_OV) X](/images/transformers/attention-head.png)

where W<sub>qk</sub> is a _d × d_ matrix called the _query-key matrix_,
and W<sub>ov</sub> is a _d × d_ matrix called the _output-value matrix_.

## Conclusion

While we now have a clear grasp of Attention modules, the specific rationale behind the calculations performed by its Attention mechanism remains partially addressed. Questions linger about the utilization of Query, Key, and Value concepts, as well as the significance of the observed matrix multiplications.

Though we possess an abstract sense that the Attention mechanism "captures the relationship between each word with each other word," the precise mechanism and its ability to understand the subtleties of individual words in the sequence remain unclear.

> Next in series will be on Multi Head Attention.

## Further reading

- [Transformers Explained Visually (Part 2): How it works, step-by-step](https://towardsdatascience.com/transformers-explained-visually-part-2-how-it-works-step-by-step-b49fa4a64f34)
- [Transformers Explained Visually (Part 3): Multi-head Attention, deep dive](https://towardsdatascience.com/transformers-explained-visually-part-3-multi-head-attention-deep-dive-1c1ff1024853)
- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/pdf/1706.03762.pdf)

_Originally published on [Medium](https://medium.com/@anu55abhi/transformers-how-large-language-models-think-f8b71547c6de)._
