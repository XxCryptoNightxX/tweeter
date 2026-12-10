/* global $ */
$(function () {
  const $form = $('#post-form');
  const $text = $form.find('[name="text"]');
  const $author = $form.find('[name="author"]');
  const $post = $form.find('button[type="submit"]');
  const $error = $('#publish-error');
  const $status = $('#status');
  const $timeline = $('#tweets-container');
  let submitting = false;
  let loadVersion = 0;

  function countCharacters() {
    const text = $text.val();
    const remaining = 140 - Array.from(text).length;
    $('#counter').text(remaining >= 0 ? remaining + ' characters left' : -remaining + ' characters over the limit');
    $post.prop('disabled', submitting || !text.trim() || remaining < 0);
  }

  function loadTimeline() {
    const version = ++loadVersion;
    $('#refresh').prop('disabled', true);
    $status.text('Loading posts…');
    $.getJSON('/tweets').done(posts => {
      if (version !== loadVersion) return;
      $timeline.empty();
      for (const post of posts) {
        const date = new Date(post.created_at);
        $('<article>').addClass('panel post').append(
          $('<header>').append($('<strong>').text(post.author), $('<time>').attr('datetime', date.toISOString()).text(date.toLocaleString())),
          $('<p>').text(post.text)
        ).appendTo($timeline);
      }
      $status.text(posts.length ? '' : 'No posts yet.');
    }).fail(() => {
      if (version === loadVersion) $status.text('Posts could not load. Select Refresh to try again.');
    }).always(() => {
      if (version === loadVersion) $('#refresh').prop('disabled', false);
    });
  }

  $text.on('input', countCharacters);
  $('#refresh').on('click', loadTimeline);
  $form.on('submit', event => {
    event.preventDefault();
    if ($post.prop('disabled')) return;
    submitting = true;
    countCharacters();
    $error.prop('hidden', true);
    $.ajax({
      url: '/tweets',
      method: 'POST',
      contentType: 'application/json',
      data: JSON.stringify({ author: $author.val(), text: $text.val() })
    }).done(() => {
      $text.val('');
      loadTimeline();
    }).fail(response => {
      $error.text(response.responseJSON?.error || 'Your post could not be saved. Try again.').prop('hidden', false);
    }).always(() => {
      submitting = false;
      countCharacters();
    });
  });
  countCharacters();
  loadTimeline();
});
