# Prompt instructions and assistant messages

The assistant's messages were designed as prompt instructions, not static copy. Each prompt below comes from the Figma file (Assignment page), followed by the message it produced, as used in the [prototype](../app).

All copy in the app lives in [`app/src/content/copy.ts`](../app/src/content/copy.ts). Messages from Figma are used word for word. Answers to the suggested questions ("Ask me" chips) aren't in Figma; I wrote them for the prototype to the same prompt rules.

## 1. Starting point ("How would you like to build your site?")

**Prompt**

> Write a brief AI assistant message for a website builder onboarding screen. Explain two starting options: Use a template for a faster launch with a proven layout, or Use my brand to build from the user's existing visual identity.
>
> Follow with a gentle invitation to choose the option that fits their next step, offering to help narrow down the direction.
>
> Use a warm, concise, conversational tone and first-person language for the assistant. Write two short paragraphs, approximately 50 words total. Return only the message, with no heading or bullet points.

**Message**

> You have two ways to start: Use a template for a faster launch with a proven layout, or Use my brand to build from your existing visual identity.
>
> Choose the one that best fits your next step, and I'll help you narrow down the right direction.

## 2. Brand direction ("Define your brand direction")

**Prompt**

> Write a short AI assistant message for a website builder's "Define your brand direction" screen.
>
> Guide users to share existing logos, colors, and brand assets through the form, explaining that these help keep their identity consistent. Explain that visual references communicate their preferred direction, while a short written description can convey tone or audience.
>
> End by reassuring users that they don't need to complete every section and should share only what's useful.
>
> Use a warm, practical tone, addressing the user directly. Write three short paragraphs, approximately 60 words total. Don't claim to have analyzed any assets. Return only the message, without headings or bullet points.

**Message**

> Use the form to share what you already have. Existing logos, colors, and brand assets help keep your identity consistent.
>
> Add visual references to communicate the direction you prefer. A short written description can also help convey tone or audience.
>
> You don't need to complete every section — share only what's useful.

## 3. Generation ("Preparing your brand board")

**Prompt**

> Write a short AI assistant message for the "Preparing your brand board" loading stage in a website builder.
>
> Explain that the visual direction, colors, and typography are being brought together into the user's brand board. Reassure them that they can review and edit the board before generating their site, and that no further input is needed at this stage.
>
> Use a calm, supportive tone, with "we're" for the assistant and "you" for the user. Write two short paragraphs, approximately 45 words total. Don't claim the board is finished or promise an exact completion time. Return only the message, without headings or bullet points.

**Message**

> We're reviewing the brand assets and references you provided to shape the visual direction, colors and typography for your site.
>
> You'll be able to review and edit the brand board before generating your site. No further input is needed for this step.

## Generation status lines

| Stage | Status | Detail |
| --- | --- | --- |
| Brand board | Analyzing brand assets... | Reading your logo, catalog and inspirations |
| | Defining visual direction... | Finding a visual language for science-led care |
| | Building the color palette... | Balancing warm neutrals and complementary tones |
| | Matching typography... | Pairing expressive headlines with clear, readable text |
| | Preparing your brand board... | Bringing your assets, colors and typography together |
| Site | Building your theme... | Setting up your site's visual foundation... |
| | Applying brand assets... | Adding your brand's colors, imagery and assets... |
| | Creating page structure... | Organizing your pages and sections... |
| | Finalizing your site... | Putting the finishing touches on your site... |

## Recovery states

| Situation | On the screen | Assistant message |
| --- | --- | --- |
| Inspiration link can't be read | We couldn't open this link. Try another link or upload an image instead. | I couldn't access that inspiration link. You can try another URL or upload an image instead. Your brand guidelines and other references are still here. You can keep them while you update this link. |
| Upload fails | That file didn't upload. Try again or choose a different file. Your other inputs are safe. | One file didn't upload. Try uploading it again, or choose a different file. Your brand guidelines and the seven successful references are safe. The failed file is marked in the form so you can see which one needs attention. |
| No logo found | Your files were uploaded, but we couldn't find a logo. You can continue and add one later in Studio. | I found your brand guidelines and visual references, but couldn't identify a logo in the uploaded assets. You can upload a logo now or continue without one. Your other inputs will stay in place, and you can add the logo later in Studio. |
| Empty catalog | Add products to get started. Your catalog is empty. Add or import products before building your site so we can create an experience around what you sell. | There aren't any products in your catalog yet. Add or import products first so your site can reflect what you sell. Once your catalog has products, you can return here and choose a template or use your existing brand. |
| Leaving halfway | Leave the builder? Your progress has been saved. You can come back and continue from where you left off. | |
| Generation interrupted | We couldn't finish generating your site. Your progress has been saved, so you can try again without starting over. | |
