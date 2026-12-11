// Offline text extraction for locally imported test-series question images.
//
// Uses Apple's on-device Vision text recognizer; nothing leaves the Mac.
// Reads image paths (one per line) from standard input and writes one JSON
// object per image to standard output: {"path": "...", "text": "..."} or
// {"path": "...", "error": "..."}. The importer compiles and runs this file.
import AppKit
import Foundation
import Vision

func emit(_ value: [String: String]) {
  guard let data = try? JSONSerialization.data(withJSONObject: value, options: []),
    let line = String(data: data, encoding: .utf8)
  else { return }
  FileHandle.standardOutput.write((line + "\n").data(using: .utf8)!)
}

while let raw = readLine(strippingNewline: true) {
  let path = raw.trimmingCharacters(in: .whitespaces)
  if path.isEmpty { continue }
  autoreleasepool {
    guard let image = NSImage(contentsOfFile: path),
      let cgImage = image.cgImage(forProposedRect: nil, context: nil, hints: nil)
    else {
      emit(["path": path, "error": "unreadable image"])
      return
    }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = false
    do {
      try VNImageRequestHandler(cgImage: cgImage).perform([request])
      let lines = (request.results ?? []).compactMap { $0.topCandidates(1).first?.string }
      emit(["path": path, "text": lines.joined(separator: "\n")])
    } catch {
      emit(["path": path, "error": error.localizedDescription])
    }
  }
}
