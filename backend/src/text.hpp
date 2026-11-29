// text.hpp : reading UTF-8 text and cleaning search words (English + Arabic).
//
// Cleaning makes different spellings of the same word equal, e.g. "Milk" == "milk":
//   * English letters become lowercase, symbols like '-' or '(' become spaces
//   * Arabic tashkeel (diacritics) and tatweel are removed
//   * alef forms (أ إ آ ٱ) become ا ,  ى becomes ي ,  ة becomes ه
//   * Arabic digits become normal digits
//   * extra spaces are removed
#pragma once
#include <cstdint>
#include <string>
#include <vector>

namespace bw {

using CodePoints = std::vector<uint32_t>;

CodePoints decodeUtf8(const std::string& s);
std::string encodeUtf8(const CodePoints& cps);

CodePoints normalizeCps(const std::string& s);   // normalised code points
std::string normalize(const std::string& s);     // normalised UTF-8 string

// Split a normalised code-point sequence on spaces.
std::vector<CodePoints> splitWords(const CodePoints& cps);

// Percent-decoding for URL query strings ('+' -> space).
std::string urlDecode(const std::string& s);

}  // namespace bw
