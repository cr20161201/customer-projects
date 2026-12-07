# Media Layout Check

Use this when a demo handles camera input, video, realtime try-on, generated
images, or responsive media containers.

Record the contract for each surface:

```text
source/input size → processing size → display container → fit/crop → fallback
```

Check one wide and one narrow viewport. Confirm aspect ratio, stable loading
containers, intentional mirror/rotation, and an explicit missing-result state.
`cover` suits immersive backgrounds; inspection media usually needs complete
visibility. The static validator does not replace a rendered browser check.
